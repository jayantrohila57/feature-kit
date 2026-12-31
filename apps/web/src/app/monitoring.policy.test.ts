import assert from "node:assert/strict";
import { test } from "node:test";
import { publicMonitoringUrl } from "./monitoring.policy.ts";

const origin = "https://feature-kits.vercel.app";
const paths = ["/", "/docs/installation", "/kits/form-kit/guide"];

const cases: ReadonlyArray<readonly [string, string | null]> = [
  [`${origin}/?search=private#token`, `${origin}/`],
  [`${origin}/docs/installation?token=secret#private`, `${origin}/docs/installation`],
  [`${origin}/kits/form-kit/guide`, `${origin}/kits/form-kit/guide`],
  [`${origin}/import?token=private`, null],
  [`${origin}/docs/secret-id`, null],
  [`${origin}/docs/installation%2fprivate`, null],
  ["https://evil.example/docs/installation", null],
  ["https://user:secret@feature-kits.vercel.app/docs/installation", null],
  ["not a url", null],
  ["/docs/installation", null],
];

for (const [url, expected] of cases) {
  test(`public monitoring URL: ${url}`, () => {
    assert.equal(publicMonitoringUrl(url, origin, paths)?.href ?? null, expected);
  });
}
