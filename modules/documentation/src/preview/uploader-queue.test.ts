import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createUploaderQueue,
  hasBrowserTransfer,
} from "../../../../features/uploader-kit/src/uploader-queue.controller.ts";
import type {
  UploaderAdapter,
  UploaderBatch,
  UploaderItem,
} from "../../../../features/uploader-kit/src/uploader-queue.types.ts";

const file = (name = "file.txt", text = "hello") => new File([text], name, { type: "text/plain" });
let timestamp = 0;
const now = () => new Date(Date.UTC(2026, 0, 1, 0, 0, 0, timestamp++)).toISOString();
function fixture() {
  let batch: UploaderBatch | undefined;
  let createCalls = 0;
  const keys: string[] = [];
  let transfers = 0;
  let failCreate = false;
  let failTransfer = false;
  let failList = false;
  let releaseTransfer: (() => void) | undefined;
  let hold = false;
  let passwordCalls = 0;
  const patch = (id: string, updates: Partial<UploaderItem>) => {
    assert.ok(batch);
    const items = batch.items.map((i) =>
      i.id === id ? { ...i, ...updates, updatedAt: now() } : i,
    );
    batch = {
      ...batch,
      items,
      finished: items.filter((i) =>
        ["completed", "canceled", "failed", "blocked"].includes(i.status),
      ).length,
    };
    return batch;
  };
  const adapter: UploaderAdapter = {
    async createBatch({ files, idempotencyKey }) {
      createCalls++;
      keys.push(idempotencyKey);
      if (failCreate) {
        failCreate = false;
        throw Error("Create failed");
      }
      const items = files.map(
        (entry, index): UploaderItem => ({
          id: `item-${index}`,
          uploadId: `upload-${index}`,
          fileId: null,
          fileName: entry.file.name,
          status: "waiting_upload",
          stage: "upload",
          attempts: 0,
          reasonCode: null,
          chunkCount: null,
          uploadStatus: "initiated",
          totalBytes: entry.file.size,
          receivedBytes: 0,
          createdAt: now(),
          updatedAt: now(),
        }),
      );
      batch = {
        id: "batch",
        status: "pending",
        total: items.length,
        finished: 0,
        items,
        createdAt: now(),
      };
      return {
        batch,
        assignments: Object.fromEntries(files.map((entry, index) => [entry.id, `item-${index}`])),
      };
    },
    async transfer({ item, signal, onProgress }) {
      transfers++;
      const bytes = Math.floor(item.totalBytes / 2);
      patch(item.id, { receivedBytes: bytes, uploadStatus: "uploading" });
      onProgress(bytes);
      onProgress(bytes - 1);
      if (hold)
        await new Promise<void>((resolve) => {
          releaseTransfer = resolve;
          signal.addEventListener("abort", resolve, { once: true });
        });
      if (signal.aborted) throw Error("aborted");
      if (failTransfer) {
        failTransfer = false;
        throw Error("interrupted");
      }
      onProgress(item.totalBytes);
      return patch(item.id, {
        status: "queued",
        stage: "verifying",
        receivedBytes: item.totalBytes,
        uploadStatus: "completed",
        fileId: "file-id",
      });
    },
    async startProcessing() {
      assert.ok(batch);
      for (const item of batch.items)
        if (item.status === "waiting_processing")
          patch(item.id, { status: "queued", stage: "metadata" });
      batch = { ...batch, processingStartedAt: now(), processingStarted: true };
      return batch;
    },
    async listBatches() {
      if (failList) throw Error("offline");
      return batch ? [batch] : [];
    },
    async getBatch() {
      assert.ok(batch);
      return batch;
    },
    async retryItem(_batch, id) {
      return patch(id, { status: "queued", stage: "verifying" });
    },
    async cancelItem(_batch, id) {
      return patch(id, { status: "canceled" });
    },
    async cancelBatch() {
      assert.ok(batch);
      for (const item of batch.items) patch(item.id, { status: "canceled" });
      return batch;
    },
    async submitPassword(_batch, id, password) {
      passwordCalls++;
      return patch(
        id,
        password === "demo"
          ? { status: "queued", reasonCode: null }
          : { status: "needs_password", reasonCode: "PASSWORD_INVALID" },
      );
    },
  };
  return {
    adapter,
    patch,
    get batch() {
      return batch;
    },
    get createCalls() {
      return createCalls;
    },
    get keys() {
      return keys;
    },
    get transfers() {
      return transfers;
    },
    get passwordCalls() {
      return passwordCalls;
    },
    failCreate() {
      failCreate = true;
    },
    failTransfer() {
      failTransfer = true;
    },
    failList(value: boolean) {
      failList = value;
    },
    hold() {
      hold = true;
    },
    release() {
      hold = false;
      releaseTransfer?.();
    },
  };
}
const tick = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

test("select, validate, same-name identity and remove drafts without transferring", () => {
  const f = fixture();
  const q = createUploaderQueue(f.adapter, { maxFiles: 2, maxBytesPerFile: 10, accept: ".txt" });
  q.addFiles([
    file("empty.txt", ""),
    file("wrong.pdf"),
    file("huge.txt", "12345678901"),
    file("same.txt"),
    file("same.txt"),
    file("extra.txt"),
  ]);
  const state = q.store.getState();
  assert.equal(state.draft.length, 2);
  assert.notEqual(state.draft[0]?.id, state.draft[1]?.id);
  assert.deepEqual(
    state.issues.map((i) => i.code),
    ["empty_file", "file_type", "file_too_large", "too_many_files"],
  );
  const first = state.draft[0];
  assert.ok(first);
  q.removeFile(first.id);
  assert.equal(q.store.getState().draft.length, 1);
  assert.equal(f.createCalls, 0);
  assert.equal(hasBrowserTransfer(q.store.getState()), false);
});

test("failed preparation preserves draft and idempotency key; duplicate start is locked", async () => {
  const f = fixture();
  const q = createUploaderQueue(f.adapter);
  q.addFiles([file()]);
  f.failCreate();
  await q.start();
  assert.equal(q.store.getState().draft.length, 1);
  assert.equal(q.store.getState().problem, "start_failed");
  f.hold();
  const attempt = q.start();
  await tick();
  await q.start();
  assert.equal(f.createCalls, 2);
  assert.equal(f.keys[0], f.keys[1]);
  assert.equal(hasBrowserTransfer(q.store.getState()), true);
  f.release();
  await attempt;
  assert.equal(q.store.getState().draft.length, 0);
  assert.equal(hasBrowserTransfer(q.store.getState()), false);
  assert.equal(q.store.getState().batches[0]?.items[0]?.status, "queued");
});

test("acknowledged bytes are monotonic; retry retains File after interrupted transfer", async () => {
  const f = fixture();
  const q = createUploaderQueue(f.adapter);
  q.addFiles([file()]);
  f.failTransfer();
  await q.start();
  assert.equal(q.store.getState().transfers["item-0"]?.status, "failed");
  assert.equal(q.store.getState().transfers["item-0"]?.receivedBytes, 2);
  assert.equal(hasBrowserTransfer(q.store.getState()), false);
  await q.retryItem("batch", "item-0");
  assert.equal(f.transfers, 2);
  assert.equal(q.store.getState().transfers["item-0"], undefined);
  assert.equal(q.store.getState().batches[0]?.items[0]?.receivedBytes, 5);
});

test("cancel active and queued transfer aborts bytes and retains confirmed backend state", async () => {
  const f = fixture();
  const q = createUploaderQueue(f.adapter);
  q.addFiles([file("a.txt"), file("b.txt")]);
  f.hold();
  const started = q.start();
  await tick();
  assert.equal(q.store.getState().transfers["item-1"]?.status, "pending");
  await q.cancelBatch("batch");
  await started;
  assert.equal(f.transfers, 1);
  assert.ok(q.store.getState().batches[0]?.items.every((i) => i.status === "canceled"));
  assert.equal(hasBrowserTransfer(q.store.getState()), false);
});

test("reconnect retains durable import and resumes only matching original file", async () => {
  const f = fixture();
  const original = createUploaderQueue(f.adapter);
  original.addFiles([file()]);
  f.failTransfer();
  await original.start();
  const reconnected = createUploaderQueue(f.adapter);
  f.failList(true);
  await reconnected.refresh();
  assert.equal(reconnected.store.getState().connected, false);
  f.failList(false);
  await reconnected.refresh();
  assert.equal(reconnected.store.getState().batches[0]?.id, "batch");
  assert.equal(await reconnected.resumeItem("batch", "item-0", file("wrong.txt")), false);
  assert.equal(await reconnected.resumeItem("batch", "item-0", file()), true);
  assert.equal(reconnected.store.getState().batches[0]?.items[0]?.status, "queued");
});

test("password wrong/correct updates durable state and does not enter store", async () => {
  const f = fixture();
  const q = createUploaderQueue(f.adapter);
  q.addFiles([file()]);
  await q.start();
  f.patch("item-0", {
    status: "needs_password",
    reasonCode: "PASSWORD_REQUIRED",
    stage: "metadata",
  });
  await q.refresh();
  await q.submitPassword("batch", "item-0", "wrong-secret");
  assert.equal(q.store.getState().batches[0]?.items[0]?.reasonCode, "PASSWORD_INVALID");
  assert.ok(!JSON.stringify(q.store.getState()).includes("wrong-secret"));
  await q.submitPassword("batch", "item-0", "demo");
  assert.equal(f.passwordCalls, 2);
  assert.equal(q.store.getState().batches[0]?.items[0]?.status, "queued");
});

test("lost completion response reconciles from authoritative list, clears interrupted overlay and cannot resurrect stale upload", async () => {
  const f = fixture();
  const originalTransfer = f.adapter.transfer;
  f.adapter.transfer = async (input) => {
    await originalTransfer(input);
    throw Error("Completion response lost");
  };
  f.failList(true);
  const q = createUploaderQueue(f.adapter);
  q.addFiles([file()]);
  f.hold();
  const sending = q.start();
  await tick();
  const stale = f.batch;
  assert.ok(stale);
  f.release();
  await sending;
  await tick();
  assert.equal(q.store.getState().transfers["item-0"]?.status, "failed");
  assert.equal(q.store.getState().batches[0]?.items[0]?.status, "waiting_upload");
  f.failList(false);
  await q.refresh();
  assert.equal(q.store.getState().batches[0]?.items[0]?.status, "queued");
  assert.deepEqual(q.store.getState().transfers, {});
  assert.equal(hasBrowserTransfer(q.store.getState()), false);
  assert.equal(await q.retryItem("batch", "item-0"), false);
  assert.equal(f.transfers, 1);
  f.adapter.listBatches = async () => [stale];
  await q.refresh();
  assert.equal(q.store.getState().batches[0]?.items[0]?.status, "queued");
  assert.deepEqual(q.store.getState().transfers, {});
});

for (const terminal of ["completed", "failed", "canceled"] as const) {
  test(`authoritative ${terminal} aborts stale local transfer and releases local draft ownership`, async () => {
    const f = fixture();
    const q = createUploaderQueue(f.adapter);
    q.addFiles([file()]);
    f.hold();
    const sending = q.start();
    await tick();
    assert.equal(hasBrowserTransfer(q.store.getState()), true);
    f.patch("item-0", {
      status: terminal === "completed" ? "queued" : terminal,
      stage: terminal === "completed" ? "verifying" : "upload",
      uploadStatus: terminal,
      receivedBytes: terminal === "completed" ? 5 : 2,
      ...(terminal === "completed" ? { fileId: "file-id" } : {}),
    });
    await q.refresh();
    await sending;
    assert.deepEqual(q.store.getState().transfers, {});
    assert.equal(q.store.getState().draft.length, 0);
    assert.equal(hasBrowserTransfer(q.store.getState()), false);
    assert.equal(q.store.getState().batches[0]?.items[0]?.uploadStatus, terminal);
    assert.equal(await q.retryItem("batch", "item-0"), false);
    assert.equal(f.transfers, 1);
  });
}

test("server processing failure overrides a lost transfer result; retry is backend-only", async () => {
  const f = fixture();
  f.failTransfer();
  const q = createUploaderQueue(f.adapter);
  q.addFiles([file()]);
  await q.start();
  f.patch("item-0", {
    status: "blocked",
    stage: "metadata",
    uploadStatus: "completed",
    receivedBytes: 5,
    fileId: "file-id",
    reasonCode: "UNSUPPORTED_FORMAT",
  });
  await q.refresh();
  assert.deepEqual(q.store.getState().transfers, {});
  assert.equal(q.store.getState().batches[0]?.items[0]?.status, "blocked");
  assert.equal(hasBrowserTransfer(q.store.getState()), false);
  assert.equal(await q.retryItem("batch", "item-0"), true);
  assert.equal(q.store.getState().batches[0]?.items[0]?.status, "queued");
  assert.equal(f.transfers, 1);
});

test("preflight exposes encrypted only, one-shot password stays outside state and wrong answer re-prompts", async () => {
  const f = fixture();
  f.adapter.inspectFile = async (file) =>
    file.name === "locked.pdf"
      ? "encrypted"
      : file.name === "plain.pdf"
        ? "unencrypted"
        : "unknown";
  const q = createUploaderQueue(f.adapter);
  q.addFiles([file("locked.pdf"), file("plain.pdf"), file("unknown.pdf")]);
  await tick();
  const [locked, plain, unknown] = q.store.getState().draft;
  assert.ok(locked && plain && unknown);
  assert.deepEqual(
    [locked.inspection, plain.inspection, unknown.inspection],
    ["encrypted", "unencrypted", "unknown"],
  );
  q.setDraftPassword(plain.id, "ignored");
  q.setDraftPassword(unknown.id, "ignored");
  q.setDraftPassword(locked.id, "wrong-secret");
  assert.equal(q.hasDraftPassword(plain.id), false);
  assert.equal(q.hasDraftPassword(unknown.id), false);
  assert.ok(!JSON.stringify(q.store.getState()).includes("wrong-secret"));
  await q.start();
  assert.equal(q.store.getState().preflight["item-0"], "encrypted");
  assert.equal(q.store.getState().preflight["item-1"], "unencrypted");
  f.patch("item-0", {
    status: "needs_password",
    stage: "metadata",
    reasonCode: "PASSWORD_REQUIRED",
  });
  await q.refresh();
  await tick();
  assert.equal(f.passwordCalls, 1);
  assert.equal(q.store.getState().batches[0]?.items[0]?.reasonCode, "PASSWORD_INVALID");
  await q.refresh();
  await tick();
  assert.equal(f.passwordCalls, 1);
  await q.submitPassword("batch", "item-0", "demo");
  assert.equal(f.passwordCalls, 2);
});

test("removed or unresolved preflight cannot retain a secret or resurrect a draft", async () => {
  const f = fixture();
  let resolve: (v: "encrypted") => void = () => {};
  f.adapter.inspectFile = () =>
    new Promise((r) => {
      resolve = r;
    });
  const q = createUploaderQueue(f.adapter);
  q.addFiles([file("locked.pdf")]);
  await tick();
  const item = q.store.getState().draft[0];
  assert.ok(item);
  q.setDraftPassword(item.id, "ignored");
  assert.equal(q.hasDraftPassword(item.id), false);
  await q.start();
  assert.equal(f.createCalls, 0);
  q.removeFile(item.id);
  resolve("encrypted");
  await tick();
  assert.equal(q.store.getState().draft.length, 0);
  assert.equal(q.hasDraftPassword(item.id), false);
});

test("conversation reset leaves durable history and reopening recovers selected batch", async () => {
  const f = fixture(),
    q = createUploaderQueue(f.adapter);
  q.addFiles([file()]);
  await q.start();
  assert.equal(q.store.getState().conversationBatchId, "batch");
  q.newConversation();
  assert.equal(q.store.getState().conversationBatchId, "batch");
  f.patch("item-0", {
    status: "needs_password",
    stage: "metadata",
    reasonCode: "PASSWORD_REQUIRED",
  });
  await q.refresh();
  q.newConversation();
  assert.equal(q.store.getState().conversationBatchId, null);
  assert.equal(q.store.getState().batches.length, 1);
  await q.refresh();
  assert.equal(q.store.getState().conversationBatchId, null);
  assert.equal(await q.showBatch("batch"), true);
  assert.equal(q.store.getState().conversationBatchId, "batch");
});

test("manual processing and summary gates do not advance without explicit action", async () => {
  const f = fixture();
  const transfer = f.adapter.transfer;
  f.adapter.transfer = async (input) => {
    await transfer(input);
    return f.patch(input.item.id, { status: "waiting_processing", stage: "verifying" });
  };
  const q = createUploaderQueue(f.adapter);
  q.addFiles([file()]);
  await q.start();
  assert.equal(q.store.getState().batches[0]?.items[0]?.status, "waiting_processing");
  assert.equal(q.viewSummary("batch"), false);
  assert.equal(q.store.getState().summaryBatchId, null);
  assert.equal(await q.startProcessing("batch"), true);
  assert.equal(await q.startProcessing("batch"), false);
  assert.equal(q.store.getState().batches[0]?.processingStarted, true);
  assert.equal(q.viewSummary("batch"), false);
  f.patch("item-0", { status: "needs_password", stage: "metadata" });
  await q.refresh();
  assert.equal(q.store.getState().summaryBatchId, null);
  assert.equal(q.viewSummary("batch"), true);
  assert.equal(q.store.getState().summaryBatchId, "batch");
  assert.equal(q.store.getState().batches[0]?.items[0]?.status, "needs_password");
});

test("background refresh stays silent; explicit refresh coalesces then records actual success", async () => {
  const f = fixture();
  const q = createUploaderQueue(f.adapter);
  const originalList = f.adapter.listBatches;
  let release: () => void = () => {};
  let calls = 0;
  f.adapter.listBatches = async (signal) => {
    calls++;
    if (calls === 1)
      await new Promise<void>((resolve) => {
        release = resolve;
      });
    return originalList(signal);
  };
  const background = q.refresh();
  assert.equal(q.store.getState().refreshing, false);
  assert.equal(q.store.getState().lastRefreshedAt, null);
  const manual = q.refreshNow();
  assert.equal(q.store.getState().refreshing, true);
  release();
  await Promise.all([background, manual]);
  assert.equal(calls, 2);
  assert.equal(q.store.getState().refreshing, false);
  const last = q.store.getState().lastRefreshedAt;
  assert.ok(last);
  await q.refresh();
  assert.equal(q.store.getState().lastRefreshedAt, last);
  f.failList(true);
  await q.refreshNow();
  assert.equal(q.store.getState().lastRefreshedAt, last);
  assert.equal(q.store.getState().problem, "refresh_failed");
});
