import assert from "node:assert/strict";
import { test } from "node:test";
import { searchDocs } from "./search.rank.ts";

const destinations = (q: string) => searchDocs(q).items.map((item) => item.url);

test("installation title and setup synonyms lead", () => {
  for (const q of ["installation", "install", "setup", "registry", "INSTALLATION"]) {
    assert.equal(destinations(q)[0], "/docs/installation", q);
  }
});
test("same-name checkbox destinations remain distinct and ordered", () => {
  const result = searchDocs("checkbox");
  assert.deepEqual(
    result.items.slice(0, 3).map((item) => item.url),
    [
      "/components/checkbox",
      "/kits/field-kit/guide/basic-fields/checkbox",
      "/kits/form-kit/guide/fields/checkbox",
    ],
  );
  assert.deepEqual(
    result.items.slice(0, 3).map((item) => item.context),
    ["Components", "Field Kit / Field plugins", "Form Kit / Form fields"],
  );
  assert.equal(new Set(destinations("checkbox")).size, result.items.length);
});
test("other exact titles and owner-qualified matches", () => {
  for (const [query, url] of [
    ["text", "/kits/field-kit/guide/basic-fields/text"],
    ["select", "/components/select"],
    ["sign in", "/docs/blocks/sign-in"],
    ["sign-in", "/docs/blocks/sign-in"],
    ["login", "/docs/blocks/sign-in"],
    ["checkbox field", "/kits/field-kit/guide/basic-fields/checkbox"],
    ["checkbox binding", "/kits/form-kit/guide/fields/checkbox"],
    ["checkbox primitive", "/components/checkbox"],
    ["CheckboxField", "/kits/field-kit/guide/basic-fields/checkbox"],
  ])
    assert.equal(destinations(query ?? "")[0], url, query);
});
test("headings grouped under canonical page; snippets are plain text", () => {
  const result = searchDocs("value contract");
  assert.ok(result.items.length > 0);
  assert.ok(
    result.items.some((page) =>
      page.headings.some((heading) => heading.title === "Value contract"),
    ),
  );
  for (const q of [
    "checkbox",
    "registry",
    "value contract",
    "CheckboxField",
    "FormKit.Field",
    "onCheckedChange",
    "Controller",
  ]) {
    const { items } = searchDocs(q);
    assert.ok(items.length > 0, q);
    assert.equal(new Set(items.map((item) => item.url)).size, items.length);
    for (const item of items) {
      assert.doesNotMatch(item.excerpt, /<\/?[A-Z][^>]*>|\*\*|```|<RegistryCards/);
      for (const heading of item.headings) assert.ok(heading.url.startsWith(`${item.url}#`));
    }
  }
});
test("empty and unmatched queries yield no results", () => {
  for (const q of ["", "   ", "💡", "qznotarealfeaturex"]) assert.deepEqual(destinations(q), []);
});

test("pricing is discoverable as a public page without changing the documentation index", () => {
  for (const query of ["pricing", "price", "cost", "free", "free forever", "sponsorship"]) {
    const [first] = searchDocs(query).items;
    assert.equal(first?.url, "/pricing", query);
    assert.equal(first?.context, "Project");
  }
});
