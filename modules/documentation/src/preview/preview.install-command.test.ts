import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getAuthoredInstallCommandSource,
  packageManagers,
  registryNamespace,
  registryUrlTemplate,
} from "../install/install.config.ts";

test("authored pure shadcn commands change only the supported CLI runner", () => {
  const canonical =
    "pnpm dlx shadcn@4.24.1 add input --dry-run --cwd './app'\n\npnpm dlx shadcn@4.24.1 add input --cwd './app'\n";
  for (const manager of packageManagers) {
    assert.equal(
      getAuthoredInstallCommandSource(canonical, manager.id),
      canonical.replace(/^pnpm dlx /gm, `${manager.runner} `),
    );
  }
});

test("mixed workspace scripts, arbitrary shell and empty content are excluded", () => {
  for (const code of [
    "",
    "cd features/field-kit\npnpm dlx shadcn@latest add input",
    "pnpm dlx shadcn@latest add input\npnpm --filter web add foo",
    "pnpm dlx shadcn@latest unknown",
    "const command = 'pnpm dlx shadcn@latest add input';",
  ]) {
    assert.equal(getAuthoredInstallCommandSource(code, "npm"), undefined);
  }
});

import { readFileSync } from "node:fs";
import type { RegistryCatalogItem } from "@modules/registry";
import catalog from "../../../registry/src/catalog/catalog.generated.json" with { type: "json" };
import { getPreviewInstallCommand as resolvePreviewInstallCommand } from "./preview.install-command.ts";

const items = catalog.items as RegistryCatalogItem[];
const lookup = (name: string) => items.find((item) => item.name === name);
const getPreviewInstallCommand = (
  input: Parameters<typeof resolvePreviewInstallCommand>[0],
  lookup: Parameters<typeof resolvePreviewInstallCommand>[1],
) =>
  resolvePreviewInstallCommand(input, lookup, {
    packageManagers,
    registryNamespace,
    registryUrlTemplate,
  });

const nativeDependencies: Record<string, readonly string[]> = {
  field: ["field", "input"],
  skeleton: ["skeleton", "button"],
  input: ["input"],
  textarea: ["textarea"],
  checkbox: ["checkbox"],
  switch: ["switch"],
  select: ["select"],
  "radio-group": ["radio-group"],
  combobox: ["combobox"],
  button: ["button"],
  "toggle-group": ["toggle-group"],
};

function nativePrompt(component: string, dependencies: readonly string[]) {
  return [
    `Implement the ${component} example in my existing React or Next.js project.`,
    `Read https://feature-kits.vercel.app/api/docs/markdown/components/${component} and https://ui.shadcn.com/docs/components/base/${component}.`,
    "This is an upstream Base UI-compatible shadcn component, not a Feature Kit registry item. Preserve local component customizations and design tokens.",
    `Preview with pnpm dlx shadcn@latest add ${dependencies.join(" ")} --dry-run from the intended UI workspace, adapting the runner to the existing package manager. If an item already exists, reuse it. Review and install only missing dependencies without --overwrite.`,
  ].join("\n");
}

test("all eleven native previews copy exactly their existing authored dependency sets", () => {
  const nativeSource = readFileSync(new URL("./preview.components.tsx", import.meta.url), "utf8");
  const authoredDependencies = Object.fromEntries(
    [
      ...nativeSource.matchAll(
        /^ {2}(?:"([a-z-]+)"|([a-z-]+)): \{\n[\s\S]*?^ {4}dependencies: (\[[^\]]+\]),\n {2}\},$/gm,
      ),
    ].map((match) => [match[1] ?? match[2], JSON.parse(match[3] ?? "[]")]),
  );
  assert.deepEqual(authoredDependencies, nativeDependencies);
  for (const [component, dependencies] of Object.entries(nativeDependencies)) {
    for (const manager of packageManagers) {
      const result = getPreviewInstallCommand(
        {
          pathname: `/components/${component}`,
          nativePrompt: nativePrompt(component, dependencies),
          sourceHref: "/examples/components.tsx.txt",
          manager: manager.id,
        },
        lookup,
      );
      assert.equal(
        result?.command,
        `${manager.runner} shadcn@latest add ${dependencies.join(" ")}`,
      );
      assert.equal(result?.label, "Copy install command");
      assert.match(result?.description ?? "", /UI workspace/);
    }
  }
});

test("native dependencies require the exact preview identity and known pure metadata", () => {
  const base = {
    pathname: "/components/field",
    sourceHref: "/examples/components.tsx.txt",
    nativePrompt: nativePrompt("field", ["field", "input"]),
    manager: "pnpm" as const,
  };
  assert.equal(
    getPreviewInstallCommand({ ...base, pathname: "/docs/components/field" }, lookup)?.command,
    "pnpm dlx shadcn@latest add field input",
  );
  for (const input of [
    { ...base, sourceHref: "/examples/other.tsx.txt" },
    { ...base, pathname: "/components/unknown" },
    { ...base, pathname: "/components/button" },
    { ...base, registryItems: ["field-text"] },
    { ...base, nativePrompt: nativePrompt("field", ["input"]) },
    { ...base, nativePrompt: nativePrompt("field", ["field", "unknown"]) },
    { ...base, nativePrompt: nativePrompt("field", ["field; rm -rf /"]) },
    {
      ...base,
      nativePrompt:
        nativePrompt("field", ["field", "input"]) +
        "\n" +
        nativePrompt("field", ["field", "button"]),
    },
  ]) {
    assert.equal(getPreviewInstallCommand(input, lookup), undefined);
  }
});

test("all individual field registry variants install only their matching layout", () => {
  const controls = items.filter(
    (item) =>
      item.meta?.featureKit?.kit === "field-kit" &&
      item.meta.featureKit.role === "plugin" &&
      !item.name.startsWith("field-kit-"),
  );
  assert.equal(
    controls.length,
    32 + items.filter((item) => item.meta?.featureKit?.pluginId).length,
  );
  for (const item of controls) {
    const workspace = item.meta?.featureKit?.layout === "monorepo";
    const baseName = item.name.replace(/-workspace$/, "");
    for (const manager of packageManagers) {
      const result = getPreviewInstallCommand(
        {
          pathname: `/kits/${item.name}`,
          registryItems: [baseName],
          alias: "root",
          manager: manager.id,
        },
        lookup,
      );
      assert.equal(
        result?.command,
        `${manager.runner} shadcn@latest add @feature-kit/${item.name}${workspace ? " --cwd 'features/field-kit'" : ""}`,
        item.name,
      );
    }
  }
});

test("workspace commands omit roots already required by another selection", () => {
  const input = {
    pathname: "/kits/form-kit/guide/structure",
    registryItems: ["form-kit", "form-kit-layout", "form-kit"],
    alias: "workspace" as const,
    manager: "bun" as const,
  };
  assert.equal(
    getPreviewInstallCommand(input, lookup)?.command,
    "bunx shadcn@latest add @feature-kit/form-kit-layout-workspace --cwd 'features/form-kit'",
  );
  assert.equal(
    getPreviewInstallCommand(
      {
        ...input,
        registryItems: ["form-kit", "field-text"],
        alias: "source",
      },
      lookup,
    )?.command,
    "bunx shadcn@latest add @feature-kit/form-kit @feature-kit/field-text",
  );
});

test("ambiguous workspaces, cross-owner dependencies and unresolved prerequisites never produce a copy command", () => {
  const input = {
    pathname: "/kits/form-kit/guide/configuration",
    alias: "workspace" as const,
    manager: "pnpm" as const,
  };
  for (const registryItems of [
    [],
    ["unknown-entry"],
    ["form-kit;rm"],
    ["form-kit", "field-text"],
    ["form-kit-config"],
    ["block-sign-in"],
    ["field-text", "form-kit-layout"],
  ]) {
    assert.equal(getPreviewInstallCommand({ ...input, registryItems }, lookup), undefined);
  }
  assert.equal(
    getPreviewInstallCommand(
      {
        ...input,
        pathname: "/kits/form-kit-workspace",
        registryItems: ["field-text"],
      },
      lookup,
    ),
    undefined,
  );
  const fieldText = lookup("field-text-workspace");
  assert(fieldText);
  for (const dependency of [
    "@feature-kit/form-kit-workspace",
    "@feature-kit/nonexistent",
    "https://unverified.example/x.json",
  ]) {
    const modifiedLookup = (name: string) =>
      name === "field-text-workspace"
        ? {
            ...fieldText,
            registryDependencies: [...(fieldText.registryDependencies ?? []), dependency],
          }
        : lookup(name);
    assert.equal(
      getPreviewInstallCommand(
        { ...input, pathname: "/kits/field-text", registryItems: ["field-text"] },
        modifiedLookup,
      ),
      undefined,
    );
  }
});

test("published registry detail paths fix the matching source layout, while guides retain flexible copy targets", async () => {
  const { getConsumerCode, getRegistryRouteAlias, getRegistrySourceName } = await import(
    "./preview.consumer-code.ts"
  );
  const variants = items.filter(
    (item) =>
      item.meta?.featureKit?.kit === "field-kit" &&
      item.meta.featureKit.role === "plugin" &&
      !item.name.startsWith("field-kit-"),
  );
  assert.equal(
    variants.length,
    32 + items.filter((item) => item.meta?.featureKit?.pluginId).length,
  );
  for (const item of variants) {
    const workspace = item.meta?.featureKit?.layout === "monorepo";
    const alias = getRegistryRouteAlias(`/kits/${item.name}`, lookup);
    assert.equal(alias, workspace ? "workspace" : "root", item.name);
    assert.equal(
      getRegistrySourceName(item.name.replace(/-workspace$/, ""), alias ?? "root"),
      item.name,
    );
    if (workspace) {
      const field = item.name.replace(/-workspace$/, "");
      assert.equal(
        getConsumerCode(
          `import { Field } from "@/src/features/field-kit/fields/${field}";`,
          alias ?? "root",
        ),
        `import { Field } from "@features/field-kit/fields/${field.replace(/^field-/, "")}";`,
      );
    }
  }
  assert.equal(getRegistryRouteAlias("/kits/field-kit/guide/basic-fields/text", lookup), undefined);
  assert.equal(getRegistryRouteAlias("/components/input", lookup), undefined);
  assert.equal(getRegistryRouteAlias("/kits/unknown-item", lookup), undefined);
});

test("a plugin and Form Kit install only their roots, even when a primitive is also selected", () => {
  const input = {
    pathname: "/plugins",
    registryItems: ["field-text", "field-slug", "field-kit-core", "form-kit", "field-password"],
    manager: "pnpm" as const,
  };
  assert.equal(
    getPreviewInstallCommand(input, lookup)?.command,
    "pnpm dlx shadcn@latest add @feature-kit/field-slug @feature-kit/form-kit @feature-kit/field-password",
  );
  assert.equal(
    getPreviewInstallCommand(
      {
        ...input,
        alias: "workspace",
        registryItems: ["field-text", "field-slug", "field-kit-core"],
      },
      lookup,
    )?.command,
    "pnpm dlx shadcn@latest add @feature-kit/field-slug-workspace --cwd 'features/field-kit'",
  );
});
