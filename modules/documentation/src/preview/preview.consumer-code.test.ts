import { strict as assert } from "node:assert";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { consumerAliases, getConsumerCode } from "./preview.consumer-code.ts";

const root = fileURLToPath(new URL("../../../../", import.meta.url));
const guides = resolve(root, "apps/web/content/docs");
const previews = resolve(root, "modules/documentation/src/preview");
const read = (directory: string, file: string) => readFileSync(resolve(directory, file), "utf8");
const registry = (name: string) =>
  JSON.parse(read(resolve(root, "apps/web/public/r"), `${name}.json`)) as {
    name: string;
    registryDependencies?: string[];
    files: { path: string; target?: string }[];
  };

const cases = [
  [
    "form-layout",
    "kits/form-kit/layout",
    "Sectioned reading-view form",
    ["form-kit", "form-kit-layout", "field-text", "field-radio", "field-checkbox"],
  ],
  [
    "text-variants",
    "kits/field-kit/basic-fields/text",
    "Native text input variants",
    ["field-text"],
  ],
  [
    "form-async-validation",
    "kits/form-kit/async-validation",
    "Asynchronous interval validation",
    ["form-kit", "field-number"],
  ],
  [
    "form-conditional",
    "kits/form-kit/conditional-fields",
    "Conditional company billing",
    ["form-kit", "field-checkbox", "field-text"],
  ],
  [
    "form-dependent-options",
    "kits/form-kit/dependent-options",
    "Async dependent palette options",
    ["form-kit", "field-select"],
  ],
  [
    "form-edit",
    "kits/form-kit/edit-record",
    "Edit an existing project",
    ["form-kit", "field-text"],
  ],
  [
    "form-steps",
    "kits/form-kit/multi-step",
    "Three-step preference form",
    ["form-kit", "field-text", "field-radio", "field-checkbox"],
  ],
  [
    "form-repeatable",
    "kits/form-kit/repeatable-rows",
    "Repeatable member invitations",
    ["form-kit", "field-text"],
  ],
  [
    "form-kit",
    "kits/form-kit/index",
    "Create a profile",
    ["form-kit", "field-text", "field-checkbox"],
  ],
  ["form-kit", "kits/form-kit/patterns", "Recover from a failed save", ["form-kit", "field-text"]],
] as const;

function stringExpression(
  node: ts.Expression | undefined,
  file: ts.SourceFile,
): string | undefined {
  if (!node) return undefined;
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isIdentifier(node)) {
    for (const statement of file.statements) {
      if (!ts.isVariableStatement(statement)) continue;
      for (const variable of statement.declarationList.declarations) {
        if (ts.isIdentifier(variable.name) && variable.name.text === node.text) {
          return stringExpression(variable.initializer, file);
        }
      }
    }
  }
  return undefined;
}

function getPreview(fileName: string, title: string) {
  const file = ts.createSourceFile(
    fileName,
    read(previews, fileName),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  let result: { code: string; items: string[]; aliases: boolean } | undefined;
  function visit(node: ts.Node) {
    if (
      (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
      node.tagName.getText(file) === "DocsPreview"
    ) {
      const attributes = node.attributes.properties.filter(ts.isJsxAttribute);
      const attr = (name: string) => attributes.find((a) => a.name.getText(file) === name);
      const text = (name: string) => {
        const value = attr(name)?.initializer;
        return value && ts.isJsxExpression(value)
          ? stringExpression(value.expression, file)
          : value && ts.isStringLiteral(value)
            ? value.text
            : undefined;
      };
      if (text("title") === title) {
        const code = text("code");
        const items = attr("registryItems")?.initializer;
        assert(
          code &&
            items &&
            ts.isJsxExpression(items) &&
            items.expression &&
            ts.isArrayLiteralExpression(items.expression),
        );
        result = {
          code,
          items: items.expression.elements.map((e) => {
            assert(ts.isStringLiteral(e));
            return e.text;
          }),
          aliases: !!attr("consumerAliases"),
        };
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(file);
  assert(result, title);
  return result;
}

function closure(names: readonly string[]) {
  const items = new Set<string>();
  const primitives = new Set<string>();
  const files: { path: string; target?: string }[] = [];
  function resolveItem(name: string) {
    if (items.has(name)) return;
    items.add(name);
    const item = registry(name);
    files.push(...item.files);
    for (const dep of item.registryDependencies ?? []) {
      if (dep.startsWith("@feature-kit/")) resolveItem(dep.slice("@feature-kit/".length));
      else primitives.add(dep);
    }
  }
  names.forEach(resolveItem);
  return { items, primitives, files };
}

function resolvesLocal(
  sourcePath: string,
  files: ReturnType<typeof closure>["files"],
  workspaceOwner?: string,
) {
  return files.some(
    ({ path, target = "" }) =>
      (!workspaceOwner || path.startsWith(`features/${workspaceOwner}/`)) &&
      [".tsx", ".ts", "/index.ts", "/index.tsx"].some((ext) => target === `${sourcePath}${ext}`),
  );
}

for (const [file, slug, title, items] of cases) {
  test(`partial-install source and copied targets: ${title}`, () => {
    const preview = getPreview(`preview.${file}.tsx`, title);
    assert.deepEqual(preview.items, [...items]);
    assert(preview.aliases);
    const mdx = read(guides, `${slug}.mdx`);
    const cards = [...mdx.matchAll(/<RegistryCards names=\{(\[[^\]]+\])\}/g)].map((match) =>
      JSON.parse(match[1] ?? "[]"),
    );
    assert(
      cards.some((card) => JSON.stringify(card) === JSON.stringify(items)),
      "page install cards must match the preview",
    );
    for (const alias of consumerAliases.map((option) => option.value)) {
      const code = getConsumerCode(preview.code, alias);
      assert.match(code, /export function/);
      const graph = closure(
        items.map((item) => (alias === "workspace" ? `${item}-workspace` : item)),
      );
      assert(!graph.items.has("field-kit") && !graph.items.has("field-kit-workspace"));
      assert(!graph.files.some((file) => file.path === "features/field-kit/src/index.ts"));
      const source = ts.createSourceFile(
        "example.tsx",
        code,
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.TSX,
      );
      for (const node of source.statements) {
        if (!ts.isImportDeclaration(node) || !ts.isStringLiteral(node.moduleSpecifier)) continue;
        const imp = node.moduleSpecifier.text;
        if (imp.startsWith("@/src/features/") || imp.startsWith("@/features/")) {
          assert(alias !== "workspace");
          const target = imp.replace(/^@\/(src\/)?features\//, "~/src/features/");
          assert(resolvesLocal(target, graph.files), `undeclared source: ${imp}`);
        } else if (imp.startsWith("@features/")) {
          assert.equal(alias, "workspace");
          const [, owner, ...sub] = imp.split("/");
          const exportPath = sub.join("/");
          if (owner === "form-kit" && exportPath === "components/ui/button") {
            assert(graph.primitives.has("button"), imp);
            continue;
          }
          const target =
            owner === "field-kit"
              ? exportPath === "core"
                ? "~/src/field-kit"
                : `~/src/fields/field-${sub[1]}`
              : exportPath === "layout"
                ? "~/src/form-layout"
                : "~/src";
          assert(resolvesLocal(target, graph.files, owner), `undeclared workspace target: ${imp}`);
        } else if (imp.startsWith("@/components/ui/")) {
          assert(graph.primitives.has(imp.split("/").at(-1) ?? ""), imp);
        }
      }
    }
  });
}

test("all field and binding guides lead with a compact install link and a preview before full install", () => {
  for (const folder of ["kits/field-kit/basic-fields", "kits/form-kit/fields"]) {
    for (const name of readdirSync(resolve(guides, folder)).filter(
      (name) => name.endsWith(".mdx") && name !== "index.mdx",
    )) {
      const mdx = read(guides, `${folder}/${name}`);
      const preview = mdx.search(/<[A-Za-z]+Preview\b/);
      const link = mdx.indexOf("](#installation)");
      const install = mdx.indexOf("## Installation");
      assert(
        link >= 0 && link < preview && preview < install,
        `${folder}/${name}: install link, first preview, exact install`,
      );
    }
  }
});

test("five block guides use concrete quoted workspace dependencies and primary JSX install before optional object rendering", () => {
  for (const kind of [
    "sign-in",
    "sign-up",
    "password-reset",
    "account-settings",
    "workspace-setup",
  ]) {
    const mdx = read(guides, `blocks/${kind}.mdx`);
    assert(
      mdx.includes(
        "pnpm --filter @features/blocks add '@features/field-kit@workspace:*' '@features/form-kit@workspace:*'",
      ),
    );
    assert(!mdx.includes("<your-blocks-package>"));
    const quickLink = mdx.indexOf("](#installation)");
    const jsxPreview = mdx.indexOf(`<BlockPreview kind="${kind}" />`);
    const fullInstall = mdx.search(/^## Installation$/m);
    const objectExample = mdx.search(/^## Object-based rendering$/m);
    assert(
      quickLink >= 0 &&
        quickLink < jsxPreview &&
        jsxPreview < fullInstall &&
        fullInstall < objectExample,
      `blocks/${kind}: canonical install link, JSX preview, full installation, optional object example`,
    );
    assert(mdx.indexOf(`block-${kind}-workspace --dry-run`) > 0);
    assert(mdx.includes(`"./${kind}": "./src/block-${kind}.tsx"`));
    assert(mdx.includes("pnpm --filter web add '@features/blocks@workspace:*'"));
    assert(mdx.includes(`from "@features/blocks/${kind}"`));
    assert(mdx.includes(`from "@/src/features/blocks/block-${kind}"`));
    assert(mdx.includes(`from "@/features/blocks/block-${kind}"`));
  }
});
