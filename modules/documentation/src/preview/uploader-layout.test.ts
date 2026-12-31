import assert from "node:assert/strict";
import { test } from "node:test";
import { createUploaderStore } from "../../../../features/uploader-kit/src/uploader.store.ts";

test("Uploader visibility minimizes active work and restores independently", () => {
  const store = createUploaderStore();
  assert.equal(store.getState().visibility, "closed");
  store.getState().dismiss(true);
  assert.equal(store.getState().visibility, "closed");
  store.getState().open();
  assert.equal(store.getState().visibility, "open");
  store.getState().dismiss(true);
  assert.equal(store.getState().visibility, "minimized");
  store.getState().open();
  assert.equal(store.getState().visibility, "open");
  store.getState().dismiss(false);
  assert.equal(store.getState().visibility, "closed");
});
test("Uploader state is scoped to the provider and owns no work details", () => {
  const first = createUploaderStore();
  const second = createUploaderStore();
  first.getState().open();
  first.getState().dismiss(true);
  assert.equal(second.getState().visibility, "closed");
  assert.deepEqual(Object.keys(first.getState()).sort(), [
    "dismiss",
    "minimize",
    "open",
    "recoverMinimized",
    "visibility",
  ]);
});

test("Explicit minimize works without active work, unlike idle dismissal", () => {
  const store = createUploaderStore();
  store.getState().minimize();
  assert.equal(store.getState().visibility, "closed");
  store.getState().open();
  store.getState().minimize();
  assert.equal(store.getState().visibility, "minimized");
  store.getState().open();
  store.getState().dismiss(false);
  assert.equal(store.getState().visibility, "closed");
});

test("Durable work recovery activates the card only from closed", () => {
  const store = createUploaderStore();
  store.getState().recoverMinimized();
  assert.equal(store.getState().visibility, "minimized");
  store.getState().open();
  store.getState().recoverMinimized();
  assert.equal(store.getState().visibility, "open");
});
