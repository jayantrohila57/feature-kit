import registry from "./catalog.generated.json";

export type RegistryInstallLayout = "single" | "monorepo" | "both";

export type RegistryCatalogItem = {
  name: string;
  type: string;
  title?: string;
  description?: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files?: { path: string; type: string; target?: string }[];
  meta?: { featureKit?: { kit: string; layout: RegistryInstallLayout } };
};

export function getRegisteredItems(): readonly RegistryCatalogItem[] {
  return registry.items as readonly RegistryCatalogItem[];
}

export function getRegisteredKitCount() {
  return new Set(getRegisteredItems().map((item) => item.meta?.featureKit?.kit ?? item.name)).size;
}

export function getRegisteredItem(name: string) {
  return getRegisteredItems().find((item) => item.name === name);
}
