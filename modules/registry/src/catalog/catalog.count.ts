import registry from "../../../../registry.json";

export function getRegisteredKitCount() {
  return registry.items.length;
}
