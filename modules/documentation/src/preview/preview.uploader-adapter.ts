import type {
  UploaderAdapter,
  UploaderBatch,
  UploaderItem,
  UploaderStage,
} from "@features/uploader-kit";

/** Synthetic in-memory example only. Never reads or sends file bytes. */
export function createDemoUploaderAdapter(): UploaderAdapter {
  const batches = new Map<string, UploaderBatch>();
  const assignmentsByKey = new Map<string, { id: string; assignments: Record<string, string> }>();
  const listeners = new Set<() => void>();
  const failed = new Set<string>();
  let timestamp = Date.now();
  const now = () => new Date(++timestamp).toISOString();
  const emit = () => {
    for (const listener of listeners) listener();
  };
  const get = (id: string) => {
    const batch = batches.get(id);
    if (!batch) throw Error("Demo batch not found");
    return structuredClone(batch);
  };
  const patch = (batchId: string, itemId: string, updates: Partial<UploaderItem>) => {
    const batch = get(batchId);
    const items = batch.items.map((item) => {
      if (item.id !== itemId) return item;
      const next = { ...item, ...updates, updatedAt: now() };
      if (next.stage !== item.stage || next.status !== item.status) {
        const status =
          next.status === "waiting_processing"
            ? "completed"
            : next.status === "queued" || next.status === "waiting_upload"
              ? "running"
              : next.status;
        const journalStatus =
          status === "running" ||
          status === "completed" ||
          status === "failed" ||
          status === "blocked" ||
          status === "needs_password" ||
          status === "canceled"
            ? status
            : "running";
        const previous = [...(item.journal ?? [])];
        const stepNames = {
          upload: "registration",
          verifying: "object_read_checksum",
          metadata: "inspect_document",
          extracting: "extract_text",
          indexing: "save_index",
        } as const;
        if (next.stage !== item.stage)
          previous.push({
            id: crypto.randomUUID(),
            stage: item.stage,
            status: "completed",
            timestamp: next.updatedAt,
            attempt: item.attempts,
            substep: stepNames[item.stage],
          });
        // Match the real gate: uploadComplete is authoritative, but the separate
        // worker object-read checksum journal begins only on explicit Start Processing.
        if (next.status === "waiting_processing") return { ...next, journal: previous };
        return {
          ...next,
          journal: [
            ...previous,
            {
              id: crypto.randomUUID(),
              stage: next.stage,
              status: journalStatus,
              timestamp: next.updatedAt,
              attempt: next.attempts,
              substep: stepNames[next.stage],
            },
          ],
        };
      }
      return next;
    });
    const finished = items.filter((i) =>
      ["completed", "failed", "blocked", "canceled"].includes(i.status),
    ).length;
    const status = items.every((i) => i.status === "completed")
      ? "completed"
      : items.every((i) => i.status === "canceled")
        ? "canceled"
        : items.some((i) => ["waiting_upload", "queued", "running"].includes(i.status))
          ? "running"
          : items.some((i) => i.status === "waiting_processing")
            ? "waiting_processing"
            : items.some((i) => i.status === "needs_password")
              ? "needs_password"
              : finished === items.length
                ? "partial"
                : "pending";
    const next: UploaderBatch = { ...batch, items, finished, status };
    batches.set(batchId, next);
    emit();
    return structuredClone(next);
  };
  const delay = (ms: number, signal?: AbortSignal) =>
    new Promise<void>((resolve, reject) => {
      if (signal?.aborted) {
        reject(new DOMException("Aborted", "AbortError"));
        return;
      }
      const canceled = () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      };
      const timer = setTimeout(() => {
        signal?.removeEventListener("abort", canceled);
        resolve();
      }, ms);
      signal?.addEventListener("abort", canceled, { once: true });
    });
  async function process(batchId: string, itemId: string, unlocked = false) {
    const order: UploaderStage[] = unlocked
      ? ["extracting", "indexing"]
      : ["verifying", "metadata", "extracting", "indexing"];
    for (const stage of order) {
      await delay(350);
      const item = get(batchId).items.find((i) => i.id === itemId);
      if (!item || item.status === "canceled") return;
      if (stage === "metadata" && item.fileName === "locked-sample.pdf" && !unlocked) {
        patch(batchId, itemId, {
          stage,
          status: "needs_password",
          reasonCode: "PASSWORD_REQUIRED",
        });
        return;
      }
      if (stage === "metadata" && item.fileName === "unsupported-sample.txt") {
        patch(batchId, itemId, { stage, status: "blocked", reasonCode: "UNSUPPORTED_FORMAT" });
        return;
      }
      patch(batchId, itemId, { stage, status: "running", reasonCode: null });
    }
    await delay(400);
    const item = get(batchId).items.find((i) => i.id === itemId);
    if (item?.status !== "canceled") patch(batchId, itemId, { status: "completed", chunkCount: 3 });
  }
  function cancel(batchId: string, itemId: string) {
    const item = get(batchId).items.find((i) => i.id === itemId);
    return item?.status === "completed"
      ? get(batchId)
      : patch(batchId, itemId, { status: "canceled" });
  }
  return {
    async inspectFile(file) {
      return file.name === "locked-sample.pdf" ? "encrypted" : "unknown";
    },
    async createBatch({ files, idempotencyKey, signal }) {
      await delay(120, signal);
      const existing = assignmentsByKey.get(idempotencyKey);
      if (existing) return { batch: get(existing.id), assignments: existing.assignments };
      const id = crypto.randomUUID();
      const assignments: Record<string, string> = {};
      const items = files.map(({ id: draftId, file }): UploaderItem => {
        const id = crypto.randomUUID();
        assignments[draftId] = id;
        return {
          id,
          uploadId: crypto.randomUUID(),
          fileId: null,
          fileName: file.name,
          status: "waiting_upload",
          stage: "upload",
          attempts: 0,
          reasonCode: null,
          chunkCount: null,
          uploadStatus: "initiated",
          totalBytes: file.size,
          receivedBytes: 0,
          createdAt: now(),
          updatedAt: now(),
        };
      });
      const batch: UploaderBatch = {
        id,
        status: "pending",
        total: items.length,
        finished: 0,
        items,
        createdAt: now(),
      };
      batches.set(id, batch);
      assignmentsByKey.set(idempotencyKey, { id, assignments });
      emit();
      return { batch: get(id), assignments };
    },
    async transfer({ batchId, item, signal, onProgress }) {
      const chunk = Math.max(1, Math.ceil(item.totalBytes / 4));
      for (let received = item.receivedBytes; received < item.totalBytes; ) {
        await delay(300, signal);
        received = Math.min(item.totalBytes, received + chunk);
        patch(batchId, item.id, { receivedBytes: received, uploadStatus: "uploading" });
        onProgress(received);
        if (item.fileName === "retry-sample.txt" && !failed.has(item.id)) {
          failed.add(item.id);
          throw Error("Synthetic interruption");
        }
      }
      const result = patch(batchId, item.id, {
        status: "waiting_processing",
        stage: "verifying",
        uploadStatus: "completed",
        fileId: crypto.randomUUID(),
      });
      return result;
    },
    async startProcessing(batchId) {
      const batch = get(batchId);
      const ready = batch.items.filter((item) => item.status === "waiting_processing");
      if (!ready.length) return batch;
      batches.set(batchId, { ...batch, processingStartedAt: now(), processingStarted: true });
      for (const item of ready) {
        patch(batchId, item.id, { status: "queued", stage: "verifying" });
        void process(batchId, item.id);
      }
      return get(batchId);
    },
    async listBatches() {
      return [...batches.values()].map((b) => structuredClone(b));
    },
    async getBatch(id) {
      return get(id);
    },
    async retryItem(id, itemId) {
      const result = patch(id, itemId, { status: "queued", stage: "verifying", reasonCode: null });
      void process(id, itemId);
      return result;
    },
    async cancelItem(id, itemId) {
      return cancel(id, itemId);
    },
    async cancelBatch(id) {
      for (const item of get(id).items) cancel(id, item.id);
      return get(id);
    },
    async submitPassword(id, itemId, password) {
      if (password !== "demo")
        return patch(id, itemId, { status: "needs_password", reasonCode: "PASSWORD_INVALID" });
      const result = patch(id, itemId, { status: "queued", stage: "extracting", reasonCode: null });
      void process(id, itemId, true);
      return result;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
