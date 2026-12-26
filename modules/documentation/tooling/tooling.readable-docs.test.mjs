import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import { unified } from "unified";
import {
  toPublicDocumentationPath,
  toSourceDocumentationPath,
} from "../src/content/content.routes.ts";
import { attributes, walk } from "./tooling.markdown-ast.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const docsRoot = path.join(root, "apps/web/content/docs");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const docs = JSON.parse(read("modules/documentation/src/markdown/markdown.generated.json"));
const search = JSON.parse(read("modules/documentation/src/search/search.generated.json"));
const sourceParser = unified().use(remarkParse).use(remarkMdx).use(remarkGfm);
const markdownParser = unified().use(remarkParse).use(remarkGfm);

test("every authored doc has one readable export with untouched authored code fences", () => {
  const files = fs
    .readdirSync(docsRoot, { recursive: true })
    .filter((file) => file.endsWith(".mdx"));
  assert.equal(Object.keys(docs).length, files.length);
  assert.equal(search.length, files.length);
  let fences = 0;
  let cardGroups = 0;
  for (const file of files) {
    const slug = file.replace(/\.mdx$/, "").replace(/(^|\/)index$/, "");
    const raw = fs
      .readFileSync(path.join(docsRoot, file), "utf8")
      .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "");
    const original = sourceParser.parse(raw);
    const value = docs[slug];
    assert.ok(value?.startsWith("# "), file);
    const rendered = markdownParser.parse(value);
    const code = [];
    walk(rendered, (node) => {
      if (node.type === "code") code.push(node.value);
      if (node.type === "html") assert.doesNotMatch(node.value, /<\/?[A-Z][^>]*>/, file);
      if (node.type === "link" && /^\/(r|examples)\//.test(node.url)) {
        assert.ok(fs.existsSync(path.join(root, "apps/web/public", node.url)), node.url);
      }
    });
    walk(original, (node) => {
      if (node.type === "code") {
        fences++;
        assert.ok(
          code.includes(node.value),
          `${file}: missing authored fence ${node.value.slice(0, 80)}`,
        );
      }
      if (node.name === "RegistryCards") {
        cardGroups++;
        for (const name of attributes(node).names) {
          for (const suffix of ["", "-workspace"]) {
            assert.ok(
              value.includes(`add @feature-kit/${name}${suffix} --cwd '`),
              `${file}: missing install for ${name}${suffix}`,
            );
            assert.ok(value.includes(`/r/${name}${suffix}.json`), file);
          }
        }
      }
    });
  }
  assert.ok(fences > 100);
  assert.ok(cardGroups > 50);
});

test("installation and Text binding can be used without executing MDX", () => {
  const install = docs.installation;
  assert.match(install, /shadcn@4\.24\.1 registry add/);
  assert.match(install, /shadcn@4\.24\.1 add @feature-kit\/field-text --cwd '\.' --dry-run/);
  assert.match(
    install,
    /shadcn@4\.24\.1 add @feature-kit\/field-text-workspace --cwd 'features\/field-kit' --dry-run/,
  );
  assert.match(install, /import \{ TextField \} from "@features\/field-kit\/fields\/text"/);
  const text = docs["kits/form-kit/fields/text"];
  assert.ok(text.includes("@/src/features/field-kit/fields/field-text"));
  const variants = docs["kits/field-kit/basic-fields/text"];
  for (const target of [
    "@/src/features/field-kit/fields/field-text",
    "@/features/field-kit/fields/field-text",
    "@features/field-kit/fields/text",
  ]) {
    assert.ok(variants.includes(target), target);
  }
  assert.match(text, /\*\*Agent prompt\*\*/);
  assert.match(text, /Controller/);
  assert.match(text, /\/r\/field-text-workspace\.json/);
  assert.match(text, /\/examples\/form-field/);
});

test("peer documentation search and discovery map canonical links without changing raw endpoints", () => {
  const publicUrls = new Set(search.map((page) => page.url));
  assert.equal(publicUrls.size, Object.keys(docs).length);
  for (const slug of Object.keys(docs)) {
    const source = ["/docs", slug].filter(Boolean).join("/");
    const canonical = toPublicDocumentationPath(source);
    assert.ok(publicUrls.has(canonical), canonical);
    assert.equal(toSourceDocumentationPath(canonical), source);
    walk(markdownParser.parse(docs[slug]), (node) => {
      if (node.type === "link" || node.type === "definition") {
        assert.equal(
          node.url,
          toPublicDocumentationPath(node.url),
          `${slug}: noncanonical URL ${node.url}`,
        );
      }
    });
  }
  const exampleIndex = JSON.parse(read("apps/web/public/examples/index.json"));
  for (const item of exampleIndex.items) {
    const expected = item.documentation.map((raw) =>
      toPublicDocumentationPath(raw.replace(/^\/api\/docs\/markdown(?=\/|$)/, "/docs")),
    );
    assert.deepEqual(item.publicDocumentation, expected);
    assert.ok(expected.every((url) => publicUrls.has(url)));
  }
  for (const [legacy, canonical] of [
    [
      "/docs/components/checkbox?tab=code#api-reference",
      "/components/checkbox?tab=code#api-reference",
    ],
    [
      "/docs/kits/field-kit/basic-fields/text#states",
      "/kits/field-kit/guide/basic-fields/text#states",
    ],
    ["/docs/kits/form-kit?preview=1", "/kits/form-kit/guide?preview=1"],
    ["/kits/form-kit", "/kits/form-kit"],
    ["/api/docs/markdown/kits/form-kit", "/api/docs/markdown/kits/form-kit"],
    ["/docs/blocks/sign-in", "/docs/blocks/sign-in"],
    ["https://external.example/docs/components", "https://external.example/docs/components"],
  ]) {
    assert.equal(toPublicDocumentationPath(legacy), canonical);
    assert.equal(toSourceDocumentationPath(canonical), legacy);
  }
});
