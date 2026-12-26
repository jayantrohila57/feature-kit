import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type { RegistryCatalogItem } from "@modules/registry";
import { toSourceDocumentationPath } from "../content/content.routes.ts";
import { registryMetadataText } from "../kit/kit.metadata.ts";
import { documentationTitle } from "../page/page.metadata.ts";
import index from "../search/search.generated.json" with { type: "json" };

const items: { items: RegistryCatalogItem[] } = JSON.parse(
  readFileSync(new URL("../../../../apps/web/public/r/registry.json", import.meta.url), "utf8"),
);

test("three checkbox task identities retain distinct owner-aware metadata", () => {
  assert.equal(documentationTitle("Checkbox", ["components", "checkbox"]), "Checkbox · Components");
  assert.equal(
    documentationTitle("Checkbox", ["kits", "field-kit", "basic-fields", "checkbox"]),
    "Checkbox field · Field Kit",
  );
  assert.equal(
    documentationTitle("Checkbox binding", ["kits", "form-kit", "fields", "checkbox"]),
    "Checkbox binding · Form Kit",
  );
  assert.equal(documentationTitle("Field Kit", ["kits", "field-kit"]), "Field Kit guide");
  assert.equal(
    documentationTitle("Form fields", ["kits", "form-kit", "fields"]),
    "Form fields · Form Kit",
  );
});

test("every documentation title and registry variant describes its own public route", () => {
  const docs = index.map((page) => ({
    title: documentationTitle(page.title, toSourceDocumentationPath(page.url).split("/").slice(2)),
    description: page.description,
  }));
  assert.equal(docs.length, 85);
  const registry = items.items.map(registryMetadataText);
  assert.equal(
    registry.length,
    54 + items.items.filter((item) => item.meta?.featureKit?.pluginId).length,
  );
  for (const item of items.items) {
    const text = registryMetadataText(item);
    assert.ok(
      text.title.endsWith(
        item.meta?.featureKit?.layout === "monorepo" ? "(Monorepo)" : "(Single app)",
      ),
    );
    assert.ok(text.description.includes(`@feature-kit/${item.name}`));
    if (item.meta?.featureKit?.layout === "monorepo") {
      assert.ok(text.description.includes(`features/${item.meta.featureKit.kit}`));
    }
  }
  const all = [...docs, ...registry];
  assert.equal(new Set(all.map((item) => item.title)).size, all.length);
  assert.equal(new Set(all.map((item) => item.description)).size, all.length);
});
