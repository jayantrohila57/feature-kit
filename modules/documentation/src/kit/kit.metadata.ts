import type { RegistryCatalogItem } from "@modules/registry";

export function registryMetadataText(item: RegistryCatalogItem) {
  const workspace = item.meta?.featureKit?.layout === "monorepo";
  const layout = workspace ? "Monorepo" : "Single app";
  const title = `${item.title ?? item.name} installation (${layout})`;
  const target = workspace
    ? `the features/${item.meta?.featureKit?.kit} workspace`
    : "an existing standalone app";
  const description = [item.description, `Install @feature-kit/${item.name} in ${target}.`]
    .filter(Boolean)
    .join(" ");
  return { title, description };
}
