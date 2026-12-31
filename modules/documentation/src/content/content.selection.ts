import type { DocumentationItem, DocumentationSpace } from "./content.navigation";
import { toPublicDocumentationPath } from "./content.routes";

export function normalizeDocumentationPath(pathname: string) {
  const publicPath = toPublicDocumentationPath(pathname);
  return publicPath.startsWith("/kits/") ? publicPath.replace(/-workspace$/, "") : publicPath;
}

export function getDocumentationSpace(spaces: DocumentationSpace[], pathname: string) {
  pathname = normalizeDocumentationPath(pathname);
  const exact = spaces.find((space) => space.href === pathname);
  if (exact) return exact;
  const matched = spaces.find(
    (space) =>
      space.href !== "/import" &&
      space.sections.some((section) => section.links.some((link) => link.url === pathname)),
  );
  if (matched?.href === "/kits" && pathname.startsWith("/kits/")) {
    const installation = matched.sections.find((section) =>
      section.links.some((link) => link.url === pathname),
    );
    const docs = installation?.kit
      ? spaces.find(
          (space) =>
            space.href ===
            (installation.kit === "plugins" ? "/plugins" : `/kits/${installation.kit}/guide`),
        )
      : undefined;
    if (docs && installation) {
      // Keep the catalog route context for breadcrumbs, but give installation pages
      // the same documentation sidebar as the selected kit (and no unrelated kit).
      return {
        ...matched,
        title: `${docs.title} installation`,
        sections: [
          ...matched.sections
            .filter((section) => !section.kit)
            .map((section) => ({ ...section, title: "Catalog" })),
          ...docs.sections,
          ...(installation.kit === "plugins"
            ? [
                {
                  title: "Installation",
                  items: [
                    {
                      title:
                        installation.links.find((link) => link.url === pathname)?.title ??
                        "Install plugin",
                      url: pathname,
                      children: [],
                    },
                  ],
                  links: installation.links.filter((link) => link.url === pathname),
                },
              ]
            : [installation]),
        ],
      };
    }
  }
  return (
    matched ??
    spaces
      .filter((space) => space.href !== "/docs" && pathname.startsWith(`${space.href}/`))
      .sort((left, right) => right.href.length - left.href.length)[0] ??
    spaces[0]
  );
}

export type Crumb = { title: string; href?: string };

function dedupeCrumbs(crumbs: Crumb[]): Crumb[] {
  return crumbs.filter((crumb, index) => crumb.title !== crumbs[index + 1]?.title);
}

function findTrail(items: DocumentationItem[], pathname: string): DocumentationItem[] {
  for (const item of items) {
    if (item.url === pathname) return [item];
    const children = findTrail(item.children, pathname);
    if (children.length) return [item, ...children];
  }
  return [];
}

export function getDocumentationBreadcrumbs(
  spaces: DocumentationSpace[],
  pathname: string,
): Crumb[] {
  pathname = normalizeDocumentationPath(pathname);
  const space = getDocumentationSpace(spaces, pathname);
  // The three public top-level scopes have independent breadcrumb roots.
  const kitScope = space?.href === "/kits" || space?.href.startsWith("/kits/");
  const peer =
    kitScope ||
    space?.href === "/components" ||
    space?.href === "/plugins" ||
    space?.href === "/import";
  const crumbs: Crumb[] =
    kitScope && space?.href !== "/kits"
      ? [{ title: "Kits", href: "/kits" }]
      : peer
        ? []
        : [{ title: "Documentation", href: "/docs" }];
  if (!space) return crumbs;
  if (space.href !== "/docs")
    crumbs.push({ title: space.href === "/kits" ? "Kits" : space.title, href: space.href });
  if (pathname === space.href)
    return crumbs.map((crumb, index) =>
      index === crumbs.length - 1 ? { title: crumb.title } : crumb,
    );
  const group = space.sections.find((section) =>
    section.links.some((link) => link.url === pathname),
  );
  if (!group) return crumbs;
  if (space.href === "/docs" && group.title !== "Overview") {
    crumbs.push({
      title: group.title,
      ...(group.url && group.url !== pathname ? { href: group.url } : {}),
    });
  }
  const trail = findTrail(group.items, pathname);
  if (space.href === "/kits" && group.title !== "Overview") {
    const fullKit = group.items.find((item) => item.title === "Full kit");
    if (fullKit?.url === pathname) {
      crumbs.push({ title: group.title });
      return crumbs;
    }
    crumbs.push({ title: group.title, ...(fullKit?.url ? { href: fullKit.url } : {}) });
    // The catalog group heading already describes the kit; avoid a duplicate breadcrumb.
    const leaf = trail.at(-1);
    if (leaf) crumbs.push({ title: leaf.title });
    return crumbs;
  }
  if (
    space.href.startsWith("/kits/") &&
    group.title !== "Basics" &&
    trail[0]?.title !== group.title
  ) {
    const parent = group.items.find((item) => item.title === group.title);
    const href = group.url ?? parent?.url;
    crumbs.push({ title: group.title, ...(href && href !== pathname ? { href } : {}) });
  }
  for (const [index, item] of trail.entries()) {
    crumbs.push({
      title: item.title,
      ...(index < trail.length - 1 && item.url ? { href: item.url } : {}),
    });
  }
  return dedupeCrumbs(crumbs);
}

/** Use the nearest meaningful capability owner rather than hiding all middle crumbs. */
export function getCompactDocumentationBreadcrumbs(
  spaces: DocumentationSpace[],
  pathname: string,
): Crumb[] {
  pathname = normalizeDocumentationPath(pathname);
  const crumbs = getDocumentationBreadcrumbs(spaces, pathname);
  const leaf = crumbs.at(-1);
  const [first] = crumbs;
  if (!first || !leaf || crumbs.length < 2) return crumbs;
  const ownerLabel = pathname.startsWith("/kits/uploader-kit/guide")
    ? "Uploader Kit"
    : pathname.startsWith("/kits/action-kit/guide")
      ? "Action Kit"
      : pathname.startsWith("/kits/breadcrumbs-kit/guide")
        ? "Breadcrumbs Kit"
        : pathname.startsWith("/kits/shell-kit/guide")
          ? "Shell Kit"
          : pathname.startsWith("/kits/form-kit/guide")
            ? "Form Kit"
            : pathname.startsWith("/kits/field-kit/guide")
              ? "Field Kit"
              : pathname.startsWith("/plugins")
                ? "Plugins"
                : pathname.startsWith("/components")
                  ? "Components"
                  : pathname.startsWith("/kits/")
                    ? crumbs[1]?.title
                    : undefined;
  const owner = crumbs.slice(0, -1).find((crumb) => crumb.title === ownerLabel);
  if (ownerLabel === leaf.title) return pathname.startsWith("/kits/") ? [first, leaf] : [leaf];
  return [owner ?? first, leaf];
}
