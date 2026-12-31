import { createStore } from "zustand/vanilla";
import type {
  UploaderAdapter,
  UploaderBatch,
  UploaderItem,
  UploaderLimits,
  UploaderQueueIssue,
  UploaderQueueState,
  UploaderTransfer,
} from "./uploader-queue.types";

export const defaultUploaderLimits = { maxFiles: 20, maxBytesPerFile: 10 * 1024 * 1024 };
const activeItem = (item: UploaderItem) =>
  item.status === "waiting_upload" ||
  item.status === "queued" ||
  item.status === "running" ||
  item.status === "waiting_processing";
const transferable = (item: UploaderItem) =>
  item.status === "waiting_upload" && ["initiated", "uploading"].includes(item.uploadStatus);
export const hasBrowserTransfer = (state: UploaderQueueState) =>
  state.starting || Object.values(state.transfers).some((transfer) => transfer.status !== "failed");
export const isProcessingStarted = (batch: UploaderBatch) =>
  Boolean(batch.processingStartedAt) ||
  batch.processingStarted === true ||
  batch.items.some(
    (item) =>
      ["queued", "running", "completed", "needs_password"].includes(item.status) ||
      ["metadata", "extracting", "indexing"].includes(item.stage) ||
      item.journal?.some((entry) => ["metadata", "extracting", "indexing"].includes(entry.stage)),
  );
export function canStartProcessing(batch: UploaderBatch, state: UploaderQueueState) {
  return (
    batch.items.some((i) => i.status === "waiting_processing") &&
    !state.pending[batch.id] &&
    !batch.items.some(
      (i) =>
        state.pending[i.id] ||
        i.status === "waiting_upload" ||
        i.status === "queued" ||
        i.status === "running" ||
        ["pending", "sending"].includes(state.transfers[i.id]?.status ?? ""),
    )
  );
}
export function canViewSummary(batch: UploaderBatch, state: UploaderQueueState) {
  return (
    !state.pending[batch.id] &&
    !batch.items.some(
      (i) =>
        state.pending[i.id] ||
        i.status === "waiting_processing" ||
        i.status === "waiting_upload" ||
        i.status === "queued" ||
        i.status === "running" ||
        ["pending", "sending"].includes(state.transfers[i.id]?.status ?? ""),
    )
  );
}
export const hasBackendWork = (state: UploaderQueueState) =>
  state.batches.some((batch) => batch.items.some(activeItem));

function accepted(file: File, accept?: string) {
  if (!accept?.trim()) return true;
  const name = file.name.toLowerCase();
  const mime = file.type.toLowerCase();
  return accept.split(",").some((raw) => {
    const rule = raw.trim().toLowerCase();
    if (rule.startsWith(".")) return name.endsWith(rule);
    if (rule.endsWith("/*")) return mime.startsWith(rule.slice(0, -1));
    return mime === rule;
  });
}
function validate(file: File, count: number, limits: UploaderLimits): UploaderQueueIssue | null {
  if (count >= limits.maxFiles) return "too_many_files";
  if (file.size === 0) return "empty_file";
  if (file.size > limits.maxBytesPerFile) return "file_too_large";
  if (!accepted(file, limits.accept)) return "file_type";
  return null;
}
function mergeBatch(previous: UploaderBatch | undefined, incoming: UploaderBatch) {
  if (!previous) return incoming;
  const earlier = new Map(previous.items.map((item) => [item.id, item]));
  let stale = false;
  const items = incoming.items.map((item) => {
    const old = earlier.get(item.id);
    // Upload IDs are immutable. A later response cannot resurrect an upload already known
    // to be terminal, even if two server observations share the same workflow timestamp.
    if (
      old &&
      (old.updatedAt > item.updatedAt ||
        (old.uploadId === item.uploadId && !transferable(old) && transferable(item)))
    ) {
      stale = true;
      return old;
    }
    return item;
  });
  return { ...(stale ? previous : incoming), items };
}
export function createUploaderQueue(
  adapter: UploaderAdapter,
  limits: UploaderLimits = defaultUploaderLimits,
) {
  const store = createStore<UploaderQueueState>(() => ({
    conversationBatchId: null,
    summaryBatchId: null,
    refreshing: false,
    lastRefreshedAt: null,
    draft: [],
    preflight: {},
    batches: [],
    transfers: {},
    issues: [],
    starting: false,
    connected: false,
    loaded: false,
    problem: null,
    pending: {},
  }));
  const files = new Map<string, File>();
  const draftPasswords = new Map<string, string>();
  const itemPasswords = new Map<string, string>();
  const inspections = new Map<string, AbortController>();
  const running = new Map<string, AbortController>();
  const canceled = new Set<string>();
  const actionControllers = new Map<string, AbortController>();
  let createController: AbortController | undefined;
  let refreshController: AbortController | undefined;
  let refreshPromise: Promise<boolean> | undefined;
  let trailingRefresh: Promise<boolean> | undefined;
  let createKey: string | undefined;
  let hydratedConversation = false;

  function upsert(incoming: readonly UploaderBatch[]) {
    const state = store.getState();
    const byId = new Map(state.batches.map((batch) => [batch.id, batch]));
    for (const batch of incoming) byId.set(batch.id, mergeBatch(byId.get(batch.id), batch));
    const batches = [...byId.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const transfers = { ...state.transfers };
    const terminal = new Set<string>();
    for (const batch of batches) {
      for (const item of batch.items) {
        if (transferable(item)) continue;
        // The server has already finalized/canceled/failed this upload, or entered durable
        // processing. A lost local response must never mask that authoritative state.
        if (transfers[item.id] || files.has(item.id) || running.has(item.id)) terminal.add(item.id);
        delete transfers[item.id];
      }
    }
    // Publish both pieces atomically so the Trace and beforeunload guard cannot disagree.
    store.setState({
      batches,
      transfers,
      connected: true,
      loaded: true,
      ...(!hydratedConversation && !state.conversationBatchId
        ? {
            conversationBatchId:
              batches.find((b) =>
                b.items.some((i) => activeItem(i) || i.status === "needs_password"),
              )?.id ?? null,
          }
        : {}),
    });
    hydratedConversation = true;
    for (const batch of batches)
      for (const item of batch.items) {
        if (item.status === "needs_password" && !actionControllers.has(item.id)) {
          const password = itemPasswords.get(item.id);
          itemPasswords.delete(item.id);
          if (password && !canceled.has(item.id)) void submitPassword(batch.id, item.id, password);
        } else if (["completed", "failed", "blocked", "canceled"].includes(item.status))
          itemPasswords.delete(item.id);
      }
    for (const id of terminal) {
      files.delete(id);
      // Stops only the local request chain; never sends a server cancellation for a finalized upload.
      running.get(id)?.abort();
    }
  }
  function updateTransfer(id: string, transfer: UploaderTransfer | null) {
    store.setState((state) => {
      const transfers = { ...state.transfers };
      if (transfer) transfers[id] = transfer;
      else delete transfers[id];
      return { transfers };
    });
  }
  function getItem(batchId: string, id: string) {
    return store
      .getState()
      .batches.find((batch) => batch.id === batchId)
      ?.items.find((item) => item.id === id);
  }
  function addFiles(incoming: Iterable<File>) {
    const current = store.getState();
    if (current.conversationBatchId) {
      const batch = current.batches.find((b) => b.id === current.conversationBatchId);
      if (
        hasBrowserTransfer(current) ||
        batch?.items.some((i) => i.status === "queued" || i.status === "running")
      )
        return;
      newConversation();
    }
    store.setState((state) => {
      if (state.starting) return state;
      const draft = [...state.draft];
      const issues: UploaderQueueState["issues"][number][] = [];
      for (const file of incoming) {
        const code = validate(file, draft.length, limits);
        if (code) issues.push({ id: crypto.randomUUID(), name: file.name, code });
        else
          draft.push({
            id: crypto.randomUUID(),
            file,
            ...(adapter.inspectFile ? { inspection: "checking" as const } : {}),
          });
      }
      if (draft.length !== state.draft.length) createKey = undefined;
      return { draft, issues };
    });
    for (const entry of store.getState().draft) {
      if (entry.inspection !== "checking" || inspections.has(entry.id) || !adapter.inspectFile)
        continue;
      const controller = new AbortController();
      inspections.set(entry.id, controller);
      void Promise.resolve()
        .then(() => adapter.inspectFile?.(entry.file, controller.signal))
        .then((result) =>
          result === "encrypted" || result === "unencrypted" ? result : ("unknown" as const),
        )
        .catch(() => "unknown" as const)
        .then((inspection) => {
          if (controller.signal.aborted) return;
          store.setState((state) => ({
            draft: state.draft.map((d) => (d.id === entry.id ? { ...d, inspection } : d)),
          }));
        })
        .finally(() => {
          if (inspections.get(entry.id) === controller) inspections.delete(entry.id);
        });
    }
  }
  function setDraftPassword(id: string, password: string) {
    if (
      store.getState().starting ||
      store.getState().draft.find((d) => d.id === id)?.inspection !== "encrypted"
    )
      return;
    if (password) draftPasswords.set(id, password.slice(0, 256));
    else draftPasswords.delete(id);
  }
  function hasDraftPassword(id: string) {
    return draftPasswords.has(id);
  }

  function removeFile(id: string) {
    if (store.getState().starting) return;
    inspections.get(id)?.abort();
    inspections.delete(id);
    draftPasswords.delete(id);
    createKey = undefined;
    store.setState((state) => ({ draft: state.draft.filter((entry) => entry.id !== id) }));
  }
  async function performRefresh(): Promise<boolean> {
    const controller = new AbortController();
    refreshController = controller;
    try {
      const list = await adapter.listBatches(controller.signal);
      if (!controller.signal.aborted) {
        upsert(list);
        const ids = new Set(list.map((batch) => batch.id));
        const omitted = store
          .getState()
          .batches.filter(
            (batch) =>
              !ids.has(batch.id) &&
              (batch.id === store.getState().conversationBatchId || batch.items.some(activeItem)),
          );
        const results = await Promise.allSettled(
          omitted.map((batch) => adapter.getBatch(batch.id, controller.signal)),
        );
        if (controller.signal.aborted) return false;
        upsert(results.flatMap((result) => (result.status === "fulfilled" ? [result.value] : [])));
        if (
          results.some(
            (result, index) =>
              result.status === "rejected" &&
              omitted[index]?.id === store.getState().conversationBatchId,
          )
        )
          throw Error("Selected import refresh failed");
        store.setState((state) => ({
          problem: state.problem === "refresh_failed" ? null : state.problem,
        }));
        return true;
      }
      return false;
    } catch {
      if (!controller.signal.aborted)
        store.setState({ connected: false, problem: "refresh_failed", loaded: true });
      return false;
    } finally {
      if (refreshController === controller) refreshController = undefined;
    }
  }
  function launchRefresh() {
    const task = performRefresh().finally(() => {
      if (refreshPromise === task) refreshPromise = undefined;
    });
    refreshPromise = task;
    return task;
  }
  function refresh() {
    if (!refreshPromise) return launchRefresh();
    if (!trailingRefresh) {
      trailingRefresh = refreshPromise.then(() => {
        trailingRefresh = undefined;
        return launchRefresh();
      });
    }
    return trailingRefresh;
  }
  async function refreshNow() {
    if (store.getState().refreshing) return;
    store.setState({ refreshing: true });
    try {
      if (await refresh()) store.setState({ lastRefreshedAt: new Date().toISOString() });
    } finally {
      store.setState({ refreshing: false });
    }
  }
  async function transfer(batchId: string, item: UploaderItem, file: File) {
    if (running.has(item.id) || canceled.has(item.id)) return;
    const latest = getItem(batchId, item.id) ?? item;
    if (!transferable(latest)) {
      updateTransfer(item.id, null);
      files.delete(item.id);
      return;
    }
    const controller = new AbortController();
    running.set(item.id, controller);
    updateTransfer(item.id, { status: "sending", receivedBytes: latest.receivedBytes });
    try {
      const batch = await adapter.transfer({
        batchId,
        item: latest,
        file,
        signal: controller.signal,
        onProgress(receivedBytes) {
          if (controller.signal.aborted || !Number.isFinite(receivedBytes)) return;
          const previous = store.getState().transfers[item.id];
          if (!previous) return;
          updateTransfer(item.id, {
            status: "sending",
            receivedBytes: Math.max(
              previous.receivedBytes,
              Math.min(latest.totalBytes, Math.max(0, receivedBytes)),
            ),
          });
        },
      });
      if (!controller.signal.aborted) {
        upsert([batch]);
        const updated = getItem(batchId, item.id);
        if (updated && transferable(updated)) {
          itemPasswords.delete(item.id);
          updateTransfer(item.id, { status: "failed", receivedBytes: updated.receivedBytes });
        } else {
          updateTransfer(item.id, null);
          files.delete(item.id);
        }
      }
    } catch {
      if (!controller.signal.aborted) {
        const authoritative = getItem(batchId, item.id);
        if (authoritative && !transferable(authoritative)) {
          updateTransfer(item.id, null);
          files.delete(item.id);
        } else {
          const acknowledged =
            store.getState().transfers[item.id]?.receivedBytes ?? latest.receivedBytes;
          itemPasswords.delete(item.id);
          updateTransfer(item.id, { status: "failed", receivedBytes: acknowledged });
          void refresh();
        }
      }
    } finally {
      running.delete(item.id);
    }
  }
  async function start() {
    const state = store.getState();
    if (
      createController ||
      state.starting ||
      hasBrowserTransfer(state) ||
      !state.draft.length ||
      state.draft.some((d) => d.inspection === "checking")
    )
      return;
    const draft = [...state.draft];
    const controller = new AbortController();
    createController = controller;
    createKey ??= crypto.randomUUID();
    store.setState({ starting: true, problem: null, issues: [] });
    try {
      const { batch, assignments } = await adapter.createBatch({
        files: draft,
        idempotencyKey: createKey,
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      const items = new Map(batch.items.map((item) => [item.id, item]));
      const entries = draft.map((entry) => ({
        draftId: entry.id,
        item: items.get(assignments[entry.id] ?? ""),
      }));
      if (
        entries.some(({ item }) => !item) ||
        new Set(entries.map(({ item }) => item?.id)).size !== draft.length
      ) {
        throw new Error("Incomplete upload assignments");
      }
      for (const { draftId, item } of entries) {
        const password = draftPasswords.get(draftId);
        draftPasswords.delete(draftId);
        if (item && password) itemPasswords.set(item.id, password);
      }
      store.setState((state) => ({
        preflight: {
          ...state.preflight,
          ...Object.fromEntries(
            entries.flatMap(({ draftId, item }) => {
              const entry = draft.find((d) => d.id === draftId);
              return item && entry ? [[item.id, entry.inspection ?? "unknown"]] : [];
            }),
          ),
        },
      }));
      upsert([batch]);
      store.setState({ conversationBatchId: batch.id, summaryBatchId: null });
      for (const { draftId, item } of entries) {
        const current = item && getItem(batch.id, item.id);
        const entry = draft.find((candidate) => candidate.id === draftId);
        if (!current || !entry || !transferable(current)) continue;
        files.set(current.id, entry.file);
        updateTransfer(current.id, { status: "pending", receivedBytes: current.receivedBytes });
      }
      const consumed = new Set(draft.map((entry) => entry.id));
      store.setState((current) => ({
        draft: current.draft.filter((entry) => !consumed.has(entry.id)),
        starting: false,
      }));
      createKey = undefined;
      // Transfer memory ownership to the per-item map; finished files need not stay referenced
      // by the original batch draft throughout later sequential transfers.
      draft.length = 0;
      // Bounded, sequential bytes; the host may process previous files concurrently server-side.
      for (const { item } of entries) {
        if (controller.signal.aborted) break;
        const file = item && files.get(item.id);
        if (item && file) await transfer(batch.id, item, file);
      }
    } catch {
      draftPasswords.clear();
      if (!controller.signal.aborted) store.setState({ problem: "start_failed" });
    } finally {
      if (createController === controller) createController = undefined;
      store.setState({ starting: false });
    }
  }
  async function action(key: string, fn: (signal: AbortSignal) => Promise<UploaderBatch>) {
    if (actionControllers.has(key)) return false;
    const controller = new AbortController();
    actionControllers.set(key, controller);
    store.setState((state) => ({
      pending: { ...state.pending, [key]: true },
      problem: null,
      summaryBatchId: null,
    }));
    try {
      const result = await fn(controller.signal);
      if (controller.signal.aborted) return false;
      upsert([result]);
      return true;
    } catch {
      if (!controller.signal.aborted) store.setState({ problem: "action_failed" });
      void refresh();
      return false;
    } finally {
      actionControllers.delete(key);
      store.setState((state) => {
        const pending = { ...state.pending };
        delete pending[key];
        return { pending };
      });
    }
  }
  async function startProcessing(batchId: string) {
    const state = store.getState();
    const batch = state.batches.find((b) => b.id === batchId);
    if (!batch || !canStartProcessing(batch, state)) return false;
    return action(batchId, (signal) => adapter.startProcessing(batchId, signal));
  }
  function viewSummary(batchId: string) {
    const state = store.getState();
    const batch = state.batches.find((b) => b.id === batchId);
    if (!batch || state.conversationBatchId !== batchId || !canViewSummary(batch, state))
      return false;
    store.setState({ summaryBatchId: batchId });
    return true;
  }
  async function retryItem(batchId: string, id: string) {
    const item = getItem(batchId, id);
    const file = files.get(id);
    if (!item || running.has(id) || actionControllers.has(id)) return false;
    if (file && transferable(item)) {
      canceled.delete(id);
      await transfer(batchId, item, file);
      return true;
    }
    if (item.uploadStatus !== "completed" || !["failed", "blocked"].includes(item.status))
      return false;
    return action(id, (signal) => adapter.retryItem(batchId, id, signal));
  }
  async function resumeItem(batchId: string, id: string, file: File) {
    const item = getItem(batchId, id);
    if (!item || !transferable(item) || running.has(id) || actionControllers.has(id)) return false;
    if (file.name !== item.fileName || file.size !== item.totalBytes || validate(file, 0, limits)) {
      store.setState({ problem: "resume_mismatch" });
      return false;
    }
    files.set(id, file);
    canceled.delete(id);
    await transfer(batchId, item, file);
    return true;
  }
  async function cancelItem(batchId: string, id: string) {
    if (actionControllers.has(id) || actionControllers.has(batchId)) return false;
    itemPasswords.delete(id);
    canceled.add(id);
    running.get(id)?.abort();
    const result = await action(id, (signal) => adapter.cancelItem(batchId, id, signal));
    if (result) {
      updateTransfer(id, null);
      files.delete(id);
    } else {
      canceled.delete(id);
      const previous = store.getState().transfers[id];
      if (previous) updateTransfer(id, { ...previous, status: "failed" });
    }
    return result;
  }
  async function cancelBatch(batchId: string) {
    if (actionControllers.has(batchId)) return false;
    const items = store.getState().batches.find((batch) => batch.id === batchId)?.items ?? [];
    if (items.some((item) => actionControllers.has(item.id))) return false;
    for (const item of items) {
      itemPasswords.delete(item.id);
      canceled.add(item.id);
      running.get(item.id)?.abort();
    }
    const result = await action(batchId, (signal) => adapter.cancelBatch(batchId, signal));
    for (const item of items) {
      if (result) {
        updateTransfer(item.id, null);
        files.delete(item.id);
      } else {
        canceled.delete(item.id);
        const previous = store.getState().transfers[item.id];
        if (previous) updateTransfer(item.id, { ...previous, status: "failed" });
      }
    }
    return result;
  }
  /** A password is never stored in this store or in mutation/query cache variables. */
  async function submitPassword(batchId: string, id: string, password: string) {
    if (getItem(batchId, id)?.status !== "needs_password" || !password) return false;
    return action(id, (signal) => adapter.submitPassword(batchId, id, password, signal));
  }
  function newConversation() {
    if (hasBrowserTransfer(store.getState())) return;
    const current = store.getState();
    const batch = current.batches.find((b) => b.id === current.conversationBatchId);
    if (batch?.items.some((i) => i.status === "queued" || i.status === "running")) return;
    const transfers = { ...current.transfers };
    for (const item of batch?.items ?? []) {
      if (transfers[item.id]?.status === "failed") {
        files.delete(item.id);
        itemPasswords.delete(item.id);
        delete transfers[item.id];
      }
    }
    store.setState({
      conversationBatchId: null,
      summaryBatchId: null,
      problem: null,
      issues: [],
      transfers,
    });
  }
  async function showBatch(id: string) {
    const existing = store.getState().batches.find((b) => b.id === id);
    if (existing) {
      store.setState({ conversationBatchId: id, summaryBatchId: null });
      return true;
    }
    const controller = new AbortController();
    try {
      upsert([await adapter.getBatch(id, controller.signal)]);
      store.setState({ conversationBatchId: id, summaryBatchId: null });
      return true;
    } catch {
      return false;
    }
  }
  function connect() {
    void refresh();
    let unsubscribe: (() => void) | undefined;
    try {
      unsubscribe = adapter.subscribe?.(() => void refresh());
    } catch {
      /* polling remains authoritative */
    }
    const interval = setInterval(() => {
      const state = store.getState();
      if (
        !state.loaded ||
        !state.connected ||
        hasBrowserTransfer(state) ||
        state.batches.some((b) =>
          b.items.some((i) => i.status === "queued" || i.status === "running"),
        )
      )
        void refresh();
    }, 2500);
    return () => {
      draftPasswords.clear();
      itemPasswords.clear();
      for (const inspection of inspections.values()) inspection.abort();
      inspections.clear();
      clearInterval(interval);
      unsubscribe?.();
      refreshController?.abort();
      createController?.abort();
      for (const controller of running.values()) controller.abort();
      for (const controller of actionControllers.values()) controller.abort();
    };
  }
  return {
    store,
    newConversation,
    showBatch,
    startProcessing,
    viewSummary,
    limits,
    addFiles,
    setDraftPassword,
    hasDraftPassword,
    removeFile,
    start,
    refresh,
    refreshNow,
    retryItem,
    resumeItem,
    cancelItem,
    cancelBatch,
    submitPassword,
    connect,
  };
}
export type UploaderQueueController = ReturnType<typeof createUploaderQueue>;
