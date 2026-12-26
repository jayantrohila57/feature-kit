import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createStandalonePreviewHref,
  parsePreviewUrlState,
  resolvePreviewQueryFile,
  writePreviewUrlState,
} from "./preview.url-state.ts";

const base = "https://feature-kits.vercel.app/kits/form-kit/guide";
const id = "p-abc123";
const file = "form-kit:features/form-kit/src/index.ts";
const initial = {
  view: "code",
  file,
  target: "workspace",
  manager: "bun",
  device: 1280,
  locale: "ur-PK",
  theme: "dark",
  wrap: true,
  expanded: false,
} as const;

test("full state round-trips under one exact example ID, preserving unrelated URL state", () => {
  const before = new URL(`${base}?campaign=docs&view=external&tag=a&tag=b#workflow`);
  const after = writePreviewUrlState(before, id, {}, initial);
  assert.equal(after.hash, "#workflow");
  assert.equal(after.searchParams.get("view"), "external");
  assert.deepEqual(after.searchParams.getAll("tag"), ["a", "b"]);
  assert.equal(after.searchParams.get("campaign"), "docs");
  assert.deepEqual(parsePreviewUrlState(after.searchParams, id, ["example", file]), initial);
  assert.deepEqual(parsePreviewUrlState(after.searchParams, "p-other"), {});
  assert.equal(before.searchParams.has("example"), false);
});

test("updates preserve prior choices; switching example discards the previous preview tuple", () => {
  const first = writePreviewUrlState(new URL(`${base}?campaign=docs#api`), id, {}, initial);
  const updated = writePreviewUrlState(first, id, { device: 375, wrap: false });
  assert.deepEqual(parsePreviewUrlState(updated.searchParams, id), {
    ...initial,
    device: 375,
    wrap: false,
  });
  const second = writePreviewUrlState(updated, "p-other", { theme: "light" }, { view: "preview" });
  assert.deepEqual(parsePreviewUrlState(second.searchParams, "p-other"), {
    view: "preview",
    theme: "light",
  });
  assert.deepEqual(parsePreviewUrlState(second.searchParams, id), {});
  assert.equal(second.searchParams.get("campaign"), "docs");
  assert.equal(second.hash, "#api");
});

test("duplicate, malformed or unsupported values do not become preview UI state", () => {
  const input = new URL(
    `${base}?example=${id}&pv-view=bad&pv-view=code&pv-target=unknown&pv-manager=exec&pv-device=0375&pv-locale=ar&pv-theme=system&pv-wrap=true&pv-expanded=1&pv-file=evil%3A../secret`,
  );
  assert.deepEqual(parsePreviewUrlState(input.searchParams, id), { expanded: true });
  input.searchParams.append("example", id);
  assert.deepEqual(parsePreviewUrlState(input.searchParams, id), {});
  assert.equal(resolvePreviewQueryFile("example", ["example", file]), "example");
  assert.equal(resolvePreviewQueryFile(file, ["example", file]), file);
  assert.equal(resolvePreviewQueryFile(file, ["example"]), "example");
  assert.equal(resolvePreviewQueryFile("other:../secret", ["other:../secret"]), "example");
});

test("standalone link preserves exact selected preview, state, unrelated query/hash and removes modal-only flag", () => {
  const first = writePreviewUrlState(
    new URL(`${base}?campaign=docs&preview=p-old#api`),
    id,
    { expanded: true },
    initial,
  );
  const href = createStandalonePreviewHref(first, id, { view: "preview" });
  const next = new URL(href, base);
  assert.equal(next.pathname, "/kits/form-kit/guide");
  assert.equal(next.searchParams.get("preview"), id);
  assert.equal(next.searchParams.get("example"), id);
  assert.equal(next.searchParams.get("campaign"), "docs");
  assert.equal(next.searchParams.has("pv-expanded"), false);
  assert.equal(next.hash, "#api");
  assert.equal(parsePreviewUrlState(next.searchParams, id).view, "code");
});

test("explicit unset removes a field, runtime malformed values are revalidated, and invalid ID changes nothing", () => {
  const first = writePreviewUrlState(new URL(base), id, {}, initial);
  const next = writePreviewUrlState(first, id, {
    file: undefined,
    target: "bad" as never,
    device: 999 as never,
  });
  assert.equal(next.searchParams.has("pv-file"), false);
  assert.equal(next.searchParams.has("pv-target"), false);
  assert.equal(next.searchParams.has("pv-device"), false);
  assert.equal(writePreviewUrlState(first, "not-an-id", { view: "preview" }).href, first.href);
});
