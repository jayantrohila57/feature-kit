import assert from "node:assert/strict";
import { test } from "node:test";
import { docsMarkdownApiPath } from "./docs-markdown-path.ts";

test("documentation root uses the root markdown endpoint", () => {
  assert.equal(docsMarkdownApiPath(undefined), "/api/docs/markdown");
  assert.equal(docsMarkdownApiPath([]), "/api/docs/markdown");
});

test("documentation slugs are encoded as individual URL segments", () => {
  assert.equal(
    docsMarkdownApiPath(["guides", "hello world"]),
    "/api/docs/markdown/guides/hello%20world",
  );
});
