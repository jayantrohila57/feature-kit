import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { dependencyNames, installRoots } from "@modules/registry/resolve";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { z } from "zod";
import plugins from "../../../features/plugins/catalog.json" with { type: "json" };
import { pluginRegistry } from "../../../features/plugins/registry.mjs";

const root = new URL("../../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const catalog = JSON.parse(read("apps/web/public/r/registry.json"));
const customDoc = read("apps/web/content/docs/plugins/custom.mdx");
const initials = JSON.parse(customDoc.split("```json\n")[1].split("```")[0]);
const variants = pluginRegistry([initials]).items;
const entries = new Map([...catalog.items, ...variants].map((item) => [item.name, item]));
const deps = (item) => dependencyNames(item, (name) => entries.get(name), `${catalog.homepage}/r/`);

test("single and workspace plugin installs share primitives and omit unrelated kits", () => {
  for (const suffix of ["", "-workspace"]) {
    const item = (id) => entries.get(`field-${id}${suffix}`);
    const selected = [item("initials"), item("text"), item("slug"), item("kit-core")];
    assert.deepEqual(
      installRoots(selected.map((entry) => ({ ...entry, includedDependencies: deps(entry) }))),
      [item("initials").name, item("slug").name],
    );
    assert.deepEqual(deps(item("initials")), [item("text").name, item("kit-core").name]);
    assert.equal(
      item("initials").files[0].target,
      suffix ? "~/src/plugins/initials.tsx" : "~/src/features/field-kit/plugins/initials.tsx",
    );
    for (const { id } of plugins) {
      const entry = item(id);
      assert.equal(entry.meta.featureKit.pluginId, id);
      assert.equal(entry.meta.featureKit.collection, "field-plugins");
      assert.ok(deps(entry).includes(item("kit-core").name));
      assert.ok(
        deps(entry).every(
          (name) =>
            name.startsWith("field-") &&
            name !== `field-kit${suffix}` &&
            name.endsWith("-workspace") === Boolean(suffix),
        ),
      );
    }
    assert.deepEqual(deps(entries.get(`form-kit${suffix}`)), []);
  }
  assert.throws(() => pluginRegistry([initials, initials]), /duplicate/);
  assert.throws(() => pluginRegistry([{ ...initials, id: "../outside" }]), /Invalid/);
});

// Load the documented custom module next to the real plugin sources without writing into the checkout.
const customURL = new URL("features/plugins/src/plugins/initials.tsx", root).href;
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === customURL) return { url: customURL, shortCircuit: true };
    if (specifier.startsWith("@/components/ui/"))
      return next(specifier.replace("@/components/ui/", "@packages/ui/components/"), context);
    if (specifier.startsWith(".") && context.parentURL?.startsWith(root.href)) {
      for (const ext of [".ts", ".tsx", "/index.ts"]) {
        const url = new URL(specifier + ext, context.parentURL);
        if (existsSync(url)) return { url: url.href, shortCircuit: true };
      }
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (!url.startsWith(root.href) || url.includes("/node_modules/") || !url.match(/\.tsx?$/))
      return next(url, context);
    const source =
      url === customURL
        ? customDoc.split("```tsx\n")[1].split("```")[0]
        : readFileSync(fileURLToPath(url), "utf8");
    return {
      shortCircuit: true,
      format: "module",
      source: ts.transpileModule(source, {
        fileName: fileURLToPath(url),
        compilerOptions: {
          target: ts.ScriptTarget.ES2022,
          module: ts.ModuleKind.ESNext,
          jsx: ts.JsxEmit.ReactJSX,
        },
      }).outputText,
    };
  },
});

const { initialsPlugin: plugin } = await import(customURL);
const { FieldKit, pluginMessage, useFieldKit } = await import("@features/field-kit/core");
const { FormKit } = await import("@features/form-kit");
function Standalone() {
  const fields = useFieldKit({ defaultValues: { initials: "AB" } });
  return h(
    FieldKit,
    {
      localization: { translateCopy: (label) => (label === "Initials" ? "Monogram" : undefined) },
    },
    h(plugin.Component, { label: "Initials", ...fields.bind("initials") }),
  );
}
test("one custom plugin works in Field Kit, Form Kit, and localized validation", () => {
  assert.equal(plugin.id, initials.id);
  assert.equal(plugin.validate("AB", {}), undefined);
  assert.equal(
    pluginMessage(plugin.validate("123", {}), (key) =>
      key === "initials.invalid" ? "Invalid initials" : undefined,
    ),
    "Invalid initials",
  );
  const html = renderToStaticMarkup(h(Standalone));
  assert.match(html, /Monogram/);
  assert.match(html, /value="AB"/);
  const schema = z.object({
    initials: z.string().refine((value) => !plugin.validate(value, { required: true })),
  });
  assert.equal(schema.safeParse({ initials: "" }).success, false);
  const form = renderToStaticMarkup(
    h(
      FormKit,
      { schema, defaultValues: { initials: "CD" }, onSubmit: () => {} },
      h(FormKit.Field, {
        name: "initials",
        render: (controller) =>
          h(plugin.Component, { label: "Initials", ...FormKit.bindField(controller, true) }),
      }),
    ),
  );
  assert.match(form, /name="initials"/);
  assert.match(form, /value="CD"/);
  assert.match(form, /disabled/);
});

const { FieldConfig, parseFieldDescriptor } = await import("@features/plugins/config");
const legacyFields = await Promise.all(
  plugins
    .filter((entry) => entry.legacy)
    .map(async ({ id }) => ({ id, fields: await import(`@features/plugins/fields/${id}`) })),
);
test("legacy imports and configuration render the same plugin controls", () => {
  for (const { id, fields } of legacyFields) {
    const plugin = Object.values(fields).find((value) => value?.id === id);
    assert.ok(plugin);
    assert.ok(Object.values(fields).includes(plugin.Component));
    const props = {
      label: "Example",
      name: "example",
      ...(id === "currency"
        ? { currency: "EUR", locale: "de-DE" }
        : id === "color-palette"
          ? { options: [{ label: "Blue", value: "blue", color: "#0000ff" }] }
          : {}),
    };
    const descriptor = parseFieldDescriptor({ ...props, type: id });
    const html = renderToStaticMarkup(
      h(FieldConfig, { field: descriptor, value: plugin.empty, onValueChange: () => {} }),
    );
    assert.match(html, /Example/);
    assert.ok(plugin.validate(plugin.empty, { ...props, required: true }));
    if (id === "currency") assert.equal(plugin.validate("123,45", props), undefined);
  }
  assert.throws(
    () => parseFieldDescriptor({ type: "initials", name: "custom", label: "Custom" }),
    /Unknown/,
  );
});
test("bindings preserve value changes, focus, blur, validation and disabled state", () => {
  const effects = [];
  const field = {
    name: "slug",
    value: "old",
    disabled: true,
    onChange: (value) => effects.push(value),
    onBlur: () => effects.push("blur"),
    ref: (element) => effects.push(element),
  };
  const bound = FormKit.bindField({ field, fieldState: { error: { message: "Already taken" } } });
  assert.equal(bound.disabled, true);
  assert.equal(bound.error, "Already taken");
  bound.onValueChange("new");
  bound.onBlur();
  bound.ref(null);
  assert.deepEqual(effects, ["new", "blur", null]);
});

test.after(() => hooks.deregister());
