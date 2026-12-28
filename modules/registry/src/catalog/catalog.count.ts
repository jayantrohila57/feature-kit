import { dependencyNames } from "../resolve";
import registry from "./catalog.generated.json";

export type RegistryInstallLayout = "single" | "monorepo" | "both";
export type RegistryItemRole = "kit" | "core" | "plugin" | "block";

export type RegistryCatalogItem = {
  name: string;
  type: string;
  title?: string;
  description?: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files?: { path: string; type: string; target?: string }[];
  meta?: {
    featureKit?: {
      kit: string;
      layout: RegistryInstallLayout;
      role?: RegistryItemRole;
      pluginId?: string;
      collection?: string;
    };
    workspacePrerequisites?: string[];
    blockCategory?: string;
  };
};

export function getRegisteredItems(): readonly RegistryCatalogItem[] {
  return registry.items as readonly RegistryCatalogItem[];
}

/** Role metadata is optional for backwards compatibility with older registries. */
export function getRegistryItemRole(item: RegistryCatalogItem): RegistryItemRole {
  const metadata = item.meta?.featureKit;
  if (metadata?.role) return metadata.role;
  const name = item.name.replace(/-workspace$/, "");
  if (metadata?.kit === "blocks") return "block";
  if (!metadata?.kit || name === metadata.kit) return "kit";
  return name.endsWith("-core") ? "core" : "plugin";
}

export function getRegistryItemRoleLabel(item: RegistryCatalogItem): string {
  return { kit: "Full kit", core: "Shared core", plugin: "Plugin", block: "Block" }[
    getRegistryItemRole(item)
  ];
}

/** Resolve actual internal dependencies without including native UI primitives. */
export function getRegistryDependencyNames(
  item: RegistryCatalogItem,
  items: readonly RegistryCatalogItem[] = getRegisteredItems(),
): string[] {
  const byName = new Map(items.map((entry) => [entry.name, entry]));
  const homePrefix = `${registry.homepage.replace(/\/$/, "")}/r/`;
  return dependencyNames(item, (name) => byName.get(name), homePrefix);
}

export function getRegisteredKitCount() {
  return new Set(
    getRegisteredItems()
      .filter((item) => getRegistryItemRole(item) === "kit")
      .map((item) => item.meta?.featureKit?.kit ?? item.name),
  ).size;
}

export function getRegisteredItem(name: string) {
  return getRegisteredItems().find((item) => item.name === name);
}
