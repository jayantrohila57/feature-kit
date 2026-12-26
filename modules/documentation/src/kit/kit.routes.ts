import { getRegisteredItems } from "@modules/registry";

export function kitPath(name: string): string {
  return `/kits/${encodeURIComponent(name)}`;
}

export function getKitParams() {
  return getRegisteredItems().map((item) => ({ name: item.name }));
}

export function getKitPaths() {
  return getKitParams().map(({ name }) => kitPath(name));
}
