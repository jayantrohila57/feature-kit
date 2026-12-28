import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import {
  fieldPluginSlug,
  getFieldPluginCategory,
  isFieldPlugin,
} from "../../registry/src/field-plugins.ts";
import {
  toPublicDocumentationPath,
  toSourceDocumentationPath,
} from "../src/content/content.routes.ts";

const read = (path) => readFileSync(new URL(`../../../${path}`, import.meta.url), "utf8");
const registry = JSON.parse(read("apps/web/public/r/registry.json")).items;
const search = JSON.parse(read("modules/documentation/src/search/search.generated.json"));
const docs = JSON.parse(read("modules/documentation/src/markdown/markdown.generated.json"));
const fieldPlugins = registry.filter(
  (item) => isFieldPlugin(item) && item.meta.featureKit.layout === "single",
);

test("all 20 independently installable field controls have a single plugin guide and both unchanged registry variants", () => {
  assert.equal(registry.length, 54);
  assert.equal(fieldPlugins.length, 20);
  const meta = JSON.parse(read("apps/web/content/docs/plugins/meta.json"));
  const index = read("apps/web/content/docs/plugins/index.mdx");
  for (const item of fieldPlugins) {
    const slug = fieldPluginSlug(item);
    assert(meta.pages.includes(slug), slug);
    assert(index.includes(`category="${getFieldPluginCategory(item)}"`));
    assert(registry.some((entry) => entry.name === `${item.name}-workspace`));
    assert.equal(search.filter((entry) => entry.url === `/plugins/${slug}`).length, 1);
    const doc = read(`apps/web/content/docs/plugins/${slug}.mdx`);
    assert.match(doc, /## Installation/);
    assert.match(doc, /## API reference/);
    assert.match(doc, /## Form Kit (usage|integration)/);
    assert(docs[`plugins/${slug}`].includes(`@feature-kit/${item.name}-workspace`));
    for (const legacy of [
      `/docs/kits/field-kit/basic-fields/${slug}`,
      `/kits/field-kit/guide/basic-fields/${slug}`,
    ]) {
      assert.equal(
        toPublicDocumentationPath(`${legacy}?tab=code#installation`),
        `/plugins/${slug}?tab=code#installation`,
      );
    }
    assert.equal(toSourceDocumentationPath(`/plugins/${slug}`), `/docs/plugins/${slug}`);
  }
  assert(
    !existsSync(
      new URL("../../../apps/web/content/docs/kits/field-kit/basic-fields", import.meta.url),
    ),
  );
  assert(
    !existsSync(new URL("../../../apps/web/content/docs/kits/form-kit/fields", import.meta.url)),
  );
  assert(!search.some((entry) => /\/guide\/(?:basic-fields|fields)(?:\/|$)/.test(entry.url)));
  assert.equal(
    toPublicDocumentationPath("/docs/kits/form-kit/fields"),
    "/kits/form-kit/guide/field-binding",
  );
  assert.equal(
    toPublicDocumentationPath("/docs/kits/form-kit/fields/optional-plugins"),
    "/kits/form-kit/guide/plugin-form",
  );
});
