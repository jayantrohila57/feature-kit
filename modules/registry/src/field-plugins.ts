import type { RegistryCatalogItem } from "./catalog/catalog.count";

export type FieldPluginCategory = "text" | "selection" | "numeric" | "date" | "specialized";

/** The independent collection retains the existing Field Kit consumer install owner. */
export function isFieldPlugin(item: RegistryCatalogItem): boolean {
  const meta = item.meta?.featureKit;
  const name = item.name.replace(/-workspace$/, "");
  return (
    (meta?.collection === "field-plugins" || meta?.kit === "field-kit") &&
    meta.role === "plugin" &&
    (Boolean(meta.pluginId) ||
      (name.startsWith("field-") && !name.startsWith("field-kit-") && name !== "field-kit"))
  );
}

export function fieldPluginSlug(item: RegistryCatalogItem): string {
  return (
    item.meta?.featureKit?.pluginId ?? item.name.replace(/-workspace$/, "").replace(/^field-/, "")
  );
}

export function getFieldPluginCategory(item: RegistryCatalogItem): FieldPluginCategory {
  const name = fieldPluginSlug(item);
  if (["text", "textarea"].includes(name)) return "text";
  if (
    [
      "checkbox",
      "switch",
      "select",
      "radio",
      "checkbox-group",
      "searchable-select",
      "toggle-group",
    ].includes(name)
  )
    return "selection";
  if (["number", "decimal", "range", "currency"].includes(name)) return "numeric";
  if (["date-time", "date-range", "quarter"].includes(name)) return "date";
  return "specialized";
}
