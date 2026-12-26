/** Distinguish task identities without renaming authored headings, short
 * navigation labels, or the search index's owner-aware titles. */
export function documentationTitle(title: string, slugs: readonly string[]): string {
  const [section, kit, group, detail] = slugs;
  if (section === "plugins" && kit) return `${title} · Plugins`;
  if (section === "components" && kit) return `${title} · Components`;
  if (section === "blocks" && kit) return `${title} · Block integration`;
  if (section !== "kits" || !kit) return title;
  const owner = kit === "field-kit" ? "Field Kit" : kit === "form-kit" ? "Form Kit" : title;
  if (!group) return `${owner} guide`;
  if (kit === "field-kit" && group === "basic-fields" && detail) {
    return `${/\bfields?$/i.test(title) ? title : `${title} field`} · ${owner}`;
  }
  if (kit === "form-kit" && group === "fields" && detail && detail !== "optional-plugins") {
    return `${/\bbinding$/i.test(title) ? title : `${title} binding`} · ${owner}`;
  }
  return title.startsWith(owner) ? title : `${title} · ${owner}`;
}
