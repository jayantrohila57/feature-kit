import type { RegistryCatalogItem } from "./catalog/catalog.count";

/** Traverse published Feature Kit edges only. shadcn resolves native UI and npm dependencies. */
export function dependencyNames(
  item: RegistryCatalogItem,
  lookup: (name: string) => RegistryCatalogItem | undefined,
  homePrefix: string,
) {
  const visited = new Set([item.name]);
  const names: string[] = [];
  function visit(entry: RegistryCatalogItem) {
    for (const dependency of entry.registryDependencies ?? []) {
      const name = dependency.startsWith("@feature-kit/")
        ? dependency.slice("@feature-kit/".length)
        : dependency.startsWith(homePrefix) && dependency.endsWith(".json")
          ? dependency.slice(homePrefix.length, -5)
          : undefined;
      const child = name ? lookup(name) : undefined;
      if (!child || visited.has(child.name)) continue;
      visited.add(child.name);
      names.push(child.name);
      visit(child);
    }
  }
  visit(item);
  return names;
}

export function installRoots(
  entries: readonly { name: string; includedDependencies: readonly string[] }[],
) {
  const included = new Set(entries.flatMap((entry) => entry.includedDependencies));
  return [...new Set(entries.map((entry) => entry.name))].filter((name) => !included.has(name));
}
