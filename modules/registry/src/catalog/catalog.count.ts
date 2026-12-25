import registry from "../../../../registry.json";

export type RegistryCatalogItem = {
  name: string;
  type: string;
  title?: string;
  description?: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files?: { path: string; type: string; target?: string }[];
};

export function getRegisteredItems(): readonly RegistryCatalogItem[] {
  return registry.items as readonly RegistryCatalogItem[];
}

export function getRegisteredKitCount() {
  return getRegisteredItems().length;
}

export function getRegisteredItem(name: string) {
  return getRegisteredItems().find((item) => item.name === name);
}
