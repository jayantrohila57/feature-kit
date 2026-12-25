import registry from "../../../../registry.json";

export type RegistryCatalogItem = {
  name: string;
  type: string;
  title?: string;
  description?: string;
};

export function getRegisteredItems(): readonly RegistryCatalogItem[] {
  return registry.items as readonly RegistryCatalogItem[];
}

export function getRegisteredKitCount() {
  return getRegisteredItems().length;
}
