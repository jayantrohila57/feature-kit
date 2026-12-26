import assert from "node:assert/strict";
import fs from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  toPublicDocumentationPath,
  toSourceDocumentationPath,
} from "../src/content/content.routes.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const docsRoot = path.join(root, "apps/web/content/docs");
const readDoc = (file) => fs.readFileSync(path.join(docsRoot, file), "utf8");

test("all 18 standard bindings explain the five typed value boundaries", () => {
  const directory = "plugins";
  const files = fs
    .readdirSync(path.join(docsRoot, directory))
    .filter(
      (file) =>
        file.endsWith(".mdx") &&
        ![
          "index.mdx",
          "integration.mdx",
          "custom.mdx",
          "password.mdx",
          "slug.mdx",
          "currency.mdx",
          "color-palette.mdx",
        ].includes(file),
    );
  let count = 0;
  for (const file of files) {
    const doc = readDoc(path.join(directory, file));
    const contracts = [...doc.matchAll(/### [^\n]*contract\n\n([\s\S]*?)\n\n```tsx/g)];
    for (const [, body] of contracts) {
      assert.deepEqual(
        [...body.matchAll(/^- \*\*([^*]+):\*\*/gm)].map((match) => match[1]),
        ["Editable type", "Empty/default", "Event adapter", "Submitted type", "Reset"],
        file,
      );
      assert.match(body, /field\.onChange/);
      count++;
    }
    assert.ok(contracts.length, file);
    assert.match(doc, /<RegistryCards names=/);
  }
  assert.equal(files.length, 16);
  assert.equal(count, 18);
  const optional = readDoc("kits/form-kit/plugin-form.mdx");
  assert.equal(
    [...optional.matchAll(/^\| \[(?:Password|Slug|Currency|Color palette)\]/gm)].length,
    4,
  );
  assert.match(optional, /\*\*omitted\*\* from the output type/);
  assert.match(
    optional,
    /\| Plugin \| Editable type \| Empty\/default \| Event adapter \| Submitted type \| Reset \|/,
  );
});

test("the published stable-ID remapping example rejects stale and obsolete errors", () => {
  const doc = readDoc("kits/form-kit/nested-collections.mdx");
  const snippet = [...doc.matchAll(/```(?:ts|tsx)\n([\s\S]+?)\n```/g)].find((match) =>
    match[1].includes("function remapLabelIssue"),
  )?.[1];
  assert.ok(snippet);
  const remap = new Function(`${stripTypeScriptTypes(snippet)}\nreturn remapLabelIssue;`)();
  const a = { id: "A", items: [{ id: "P", label: "One" }] };
  const b = { id: "B", items: [{ id: "Q", label: "Two" }] };
  const submitted = { revision: 17, groups: [a, b] };
  const issue = { revision: 17, groupId: "B", itemId: "Q", message: "Invalid label" };
  assert.deepEqual(remap(issue, submitted, [a, b], 17), {
    path: "groups.1.items.0.label",
    message: "Invalid label",
  });
  assert.deepEqual(remap(issue, submitted, [b], 17), {
    path: "groups.0.items.0.label",
    message: "Invalid label",
  });
  assert.equal(remap(issue, submitted, [a], 17), undefined);
  assert.equal(remap(issue, submitted, [{ ...b, items: [] }], 17), undefined);
  assert.equal(
    remap(issue, submitted, [{ ...b, items: [{ id: "Q", label: "Changed" }] }], 17),
    undefined,
  );
  assert.equal(remap({ ...issue, revision: 16 }, submitted, [b], 17), undefined);
  assert.equal(remap(issue, submitted, [b], 18), undefined);
});

test("shipped catalog scope and public headings are explicit", () => {
  for (const directory of ["blocks", "components"]) {
    const files = fs
      .readdirSync(path.join(docsRoot, directory))
      .filter((file) => file.endsWith(".mdx") && file !== "index.mdx");
    assert.equal(files.length, directory === "blocks" ? 5 : 11);
    for (const file of files) {
      const doc = readDoc(path.join(directory, file));
      assert.match(doc, /^## API reference$/m, file);
      assert.doesNotMatch(doc, /^## API(?: and behavior| and integration)?$/m, file);
      if (directory === "blocks") assert.match(doc, /^## Installation$/m, file);
    }
  }
  for (const file of ["password", "slug"]) {
    assert.match(readDoc(`plugins/${file}.mdx`), /^## API reference$/m);
  }
  const introduction = readDoc("index.mdx");
  assert.match(introduction, /Field Kit.*Form Kit.*Blocks/);
  assert.match(introduction, /future/i);
});

test("both registry layouts publish the same optional block heading contract", () => {
  for (const block of [
    "account-settings",
    "password-reset",
    "sign-in",
    "sign-up",
    "workspace-setup",
  ]) {
    const sourceName = `features/blocks/src/block-${block}.tsx`;
    const source = fs.readFileSync(path.join(root, sourceName), "utf8");
    assert.match(source, /heading\?: "h2" \| "h3" \| "h4" \| "h5" \| "h6"/);
    assert.match(source, /heading: Heading = "h2"/);
    assert.match(source, /aria-labelledby=\{headingId\}/);
    for (const suffix of ["", "-workspace"]) {
      const json = JSON.parse(
        fs.readFileSync(path.join(root, `apps/web/public/r/block-${block}${suffix}.json`), "utf8"),
      );
      const file = json.files.find((file) => file.path === sourceName);
      assert.equal(file?.content, source, block + suffix);
    }
  }
});

test("every renamed canonical heading retains its exact legacy alias", () => {
  const source = fs.readFileSync(
    path.join(root, "modules/documentation/src/mdx/mdx.components.tsx"),
    "utf8",
  );
  const body = source.match(/export function getDocHeadingAliases[\s\S]+?\n\}/)?.[0];
  assert.ok(body);
  const sourceAliases = new Function(
    "toSourceDocumentationPath",
    `${stripTypeScriptTypes(body.replace("export function", "function"))}\nreturn getDocHeadingAliases;`,
  )(toSourceDocumentationPath);
  const aliases = (pathname) => {
    const value = sourceAliases(pathname);
    assert.deepEqual(sourceAliases(toPublicDocumentationPath(pathname)), value, pathname);
    return value;
  };
  const blockAliases = { installation: ["install"], "api-reference": ["api-and-behavior"] };
  for (const file of [
    "account-settings",
    "password-reset",
    "sign-in",
    "sign-up",
    "workspace-setup",
  ]) {
    assert.deepEqual(aliases(`/docs/blocks/${file}`), blockAliases);
  }
  for (const file of [
    "button",
    "checkbox",
    "combobox",
    "field",
    "input",
    "radio-group",
    "select",
    "skeleton",
    "switch",
    "textarea",
    "toggle-group",
  ]) {
    assert.deepEqual(aliases(`/docs/components/${file}`), {
      "api-reference": ["api-and-integration"],
    });
  }
  for (const file of ["password", "slug"]) {
    assert.deepEqual(aliases(`/docs/plugins/${file}`), {
      "api-reference": ["api"],
    });
  }
  for (const file of ["searchable-select", "toggle-group"]) {
    const doc = readDoc(`plugins/${file}.mdx`);
    assert.match(doc, /^### Single-value contract$/m);
    assert.match(doc, /^### Multiple-value contract$/m);
    assert.deepEqual(aliases(`/docs/plugins/${file}`), {
      "single-value-contract": ["value-contract"],
      "multiple-value-contract": ["value-contract-1"],
    });
  }
  assert.equal(aliases("/docs/kits/form-kit"), undefined);
});
