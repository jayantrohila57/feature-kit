import type { RegistryCatalogItem } from "@modules/registry";
import { dependencyNames, installRoots } from "@modules/registry/resolve";
import type { PackageManager } from "../install/install.config";
import type { ConsumerAlias } from "./preview.consumer-code";

type RegistryLookup = (name: string) => RegistryCatalogItem | undefined;
type InstallCommandConfig = {
  packageManagers: readonly { id: PackageManager; runner: string }[];
  registryNamespace: string;
  registryUrlTemplate: string;
};

type PreviewInstallCommandInput = {
  pathname: string;
  registryItems?: readonly string[];
  alias?: ConsumerAlias;
  nativePrompt?: string | null;
  sourceHref?: string;
  manager: PackageManager;
};

export type PreviewInstallCommand = {
  command: string;
  label: string;
  description: string;
};

const validName = /^[a-z0-9][a-z0-9-]*$/;
const nativeComponents = new Set([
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
]);
const label = "Copy install command";

function nativeItems(
  pathname: string,
  sourceHref: string | undefined,
  prompt: string | null | undefined,
) {
  const match = pathname.match(/^(?:\/docs)?\/components\/([a-z0-9-]+)$/);
  const component = match?.[1];
  if (
    !component ||
    !nativeComponents.has(component) ||
    sourceHref !== "/examples/components.tsx.txt" ||
    !prompt?.includes(
      "This is an upstream Base UI-compatible shadcn component, not a Feature Kit registry item.",
    ) ||
    !prompt.includes(`/api/docs/markdown/components/${component} and `)
  ) {
    return undefined;
  }
  // The existing native example metadata emits precisely this line. Extract
  // its actual dependencies, never infer an install item from the title.
  const matches = Array.from(
    prompt.matchAll(
      /^Preview with pnpm dlx shadcn@latest add ([a-z0-9-]+(?: [a-z0-9-]+)*) --dry-run from the intended UI workspace, adapting the runner to the existing package manager\./gm,
    ),
  );
  const items = matches.length === 1 ? matches[0]?.[1]?.split(" ") : undefined;
  if (!items?.includes(component) || !items.every((item) => nativeComponents.has(item)))
    return undefined;
  return [...new Set(items)];
}

function internalDependency(
  dependency: string,
  { registryNamespace, registryUrlTemplate }: InstallCommandConfig,
): string | undefined {
  const registryItemUrlPrefix = registryUrlTemplate.replace("{name}.json", "");
  if (dependency.startsWith(`${registryNamespace}/`)) {
    return dependency.slice(registryNamespace.length + 1);
  }
  if (dependency.startsWith(registryItemUrlPrefix) && dependency.endsWith(".json")) {
    return dependency.slice(registryItemUrlPrefix.length, -5);
  }
  return undefined;
}

function workspaceGraphSafe(
  root: RegistryCatalogItem,
  owner: string,
  lookup: RegistryLookup,
  visited: Set<string>,
  config: InstallCommandConfig,
): boolean {
  if (visited.has(root.name)) return true;
  if (
    root.meta?.featureKit?.kit !== owner ||
    root.meta.featureKit.layout !== "monorepo" ||
    (root.meta.workspacePrerequisites?.length ?? 0) > 0
  ) {
    return false;
  }
  visited.add(root.name);
  for (const dependency of root.registryDependencies ?? []) {
    const name = internalDependency(dependency, config);
    if (name === undefined) {
      // A plain native shadcn dependency installs inside this workspace.
      // Unknown namespaced/URL dependency sources are not safe to infer.
      if (!validName.test(dependency)) return false;
      continue;
    }
    const item = validName.test(name) ? lookup(name) : undefined;
    if (!item || !workspaceGraphSafe(item, owner, lookup, visited, config)) return false;
  }
  return true;
}

/** A copy action is offered only for explicitly declared, verifiable install
 * items. The caller supplies the published registry lookup to keep this
 * helper deterministic and testable without the UI or Node-specific loaders. */
export function getPreviewInstallCommand(
  input: PreviewInstallCommandInput,
  lookup: RegistryLookup,
  config: InstallCommandConfig,
): PreviewInstallCommand | undefined {
  const { packageManagers, registryNamespace } = config;
  const runner = packageManagers.find((option) => option.id === input.manager)?.runner;
  if (!runner) return undefined;
  const pathname = input.pathname.split(/[?#]/, 1)[0] ?? "";
  const base = `${runner} shadcn@latest add`;

  if (input.sourceHref === "/examples/components.tsx.txt") {
    // Never conflate the native library and Feature Kit registry.
    if (input.registryItems?.length) return undefined;
    const items = nativeItems(pathname, input.sourceHref, input.nativePrompt);
    return items
      ? {
          command: `${base} ${items.join(" ")}`,
          label,
          description:
            "Run in your intended UI workspace. Review a dry run and keep existing components.",
        }
      : undefined;
  }

  const names = [...new Set(input.registryItems ?? [])];
  if (!names.length || !names.every((name) => validName.test(name))) return undefined;
  const selected = names.map(lookup);
  if (selected.some((item) => !item?.meta?.featureKit)) return undefined;
  const roots = selected as RegistryCatalogItem[];
  const routeName = pathname.match(/^\/kits\/([a-z0-9-]+)$/)?.[1];
  const routeItem = routeName ? lookup(routeName) : undefined;
  const routeWorkspace = routeItem?.meta?.featureKit?.layout === "monorepo";
  const workspace = routeWorkspace || input.alias === "workspace";

  function minimal(items: RegistryCatalogItem[]) {
    return installRoots(
      items.map((item) => ({
        name: item.name,
        includedDependencies: dependencyNames(
          item,
          lookup,
          config.registryUrlTemplate.replace("{name}.json", ""),
        ),
      })),
    );
  }

  if (!workspace) {
    if (roots.some((item) => item.meta?.featureKit?.layout !== "single")) return undefined;
    return {
      command: `${base} ${minimal(roots)
        .map((name) => `${registryNamespace}/${name}`)
        .join(" ")}`,
      label,
      description:
        "Run from the app root after registering @feature-kit. Review the dry run before applying.",
    };
  }

  const mapped = roots.map((item) => {
    if (item.meta?.featureKit?.layout === "monorepo") return item;
    if (item.meta?.featureKit?.layout !== "single") return undefined;
    const variant = lookup(`${item.name}-workspace`);
    return variant?.meta?.featureKit?.kit === item.meta.featureKit.kit ? variant : undefined;
  });
  if (mapped.some((item) => !item)) return undefined;
  const workspaceRoots = mapped as RegistryCatalogItem[];
  const owner = workspaceRoots[0]?.meta?.featureKit?.kit;
  if (
    !owner ||
    !validName.test(owner) ||
    (routeWorkspace && routeItem?.meta?.featureKit?.kit !== owner)
  ) {
    return undefined;
  }
  const visited = new Set<string>();
  if (!workspaceRoots.every((item) => workspaceGraphSafe(item, owner, lookup, visited, config))) {
    return undefined;
  }
  const workspaceNames = minimal(workspaceRoots);
  return {
    command: `${base} ${workspaceNames.map((name) => `${registryNamespace}/${name}`).join(" ")} --cwd 'features/${owner}'`,
    label,
    description: `Run from the repository root after registering @feature-kit in features/${owner}. Review the dry run first.`,
  };
}
