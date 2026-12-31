/** Distinguish task identities without renaming authored headings, short
 * navigation labels, or the search index's owner-aware titles. */
export function documentationTitle(title: string, slugs: readonly string[]): string {
  const [section, kit, group] = slugs;
  if (section === "plugins" && kit) return `${title} · Plugins`;
  if (section === "components" && kit) return `${title} · Components`;
  if (section !== "kits" || !kit) return title;
  const owner =
    kit === "field-kit"
      ? "Field Kit"
      : kit === "form-kit"
        ? "Form Kit"
        : kit === "breadcrumbs-kit"
          ? "Breadcrumbs Kit"
          : kit === "uploader-kit"
            ? "Uploader Kit"
            : kit === "action-kit"
              ? "Action Kit"
              : kit === "shell-kit"
                ? "Shell Kit"
                : title;
  if (!group) return `${owner} guide`;
  return title.startsWith(owner) ? title : `${title} · ${owner}`;
}
