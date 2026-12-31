import type { RegistryCatalogItem } from "@modules/registry";

export const consumerAliases = [
  { value: "root", label: "Project-root alias", description: "@/src/features" },
  { value: "source", label: "Source-root alias", description: "@/features" },
  { value: "workspace", label: "Workspace packages", description: "@features/*" },
] as const;

export type ConsumerAlias = (typeof consumerAliases)[number]["value"];

/** Adapt explicit imports in a standalone source example to the selected consumer layout. */
export function getConsumerCode(code: string, alias: ConsumerAlias) {
  if (alias === "root") return code;
  if (alias === "source") return code.replaceAll("@/src/features/", "@/features/");

  return (
    code
      .replaceAll("@/src/features/field-kit/field-kit", "@features/field-kit/core")
      .replace(
        /@\/src\/features\/field-kit\/fields\/field-([a-z-]+)/g,
        "@features/field-kit/fields/$1",
      )
      .replaceAll("@/src/features/form-kit/form-layout", "@features/form-kit/layout")
      .replaceAll("@/src/features/form-kit", "@features/form-kit")
      .replaceAll("@/src/features/shell-kit", "@features/shell-kit")
      .replaceAll("@/src/features/action-kit", "@features/action-kit")
      .replaceAll("@/src/features/uploader-kit", "@features/uploader-kit")
      .replaceAll("@/src/features/breadcrumbs-kit", "@features/breadcrumbs-kit")
      // Form Kit declares Button and the workspace guide exposes its local UI subpath.
      // If the consumer already uses an equivalent UI primitive, preserve that alias instead.
      .replaceAll("@/components/ui/button", "@features/form-kit/components/ui/button")
  );
}

/** A published detail route describes one exact registry layout. Guides may choose their own copy target. */
export function getRegistryRouteAlias(
  pathname: string,
  lookup: (name: string) => RegistryCatalogItem | undefined,
): ConsumerAlias | undefined {
  const name = pathname.match(/^\/kits\/([a-z0-9-]+)$/)?.[1];
  const layout = name ? lookup(name)?.meta?.featureKit?.layout : undefined;
  return layout === "monorepo" ? "workspace" : layout === "single" ? "root" : undefined;
}

export function getRegistrySourceName(name: string, alias: ConsumerAlias) {
  return name.replace(/-workspace$/, "") + (alias === "workspace" ? "-workspace" : "");
}
