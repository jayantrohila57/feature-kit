import type { DocumentationItem, DocumentationSpace } from "./content.navigation";

export function normalizeDocumentationPath(pathname: string) {
  return pathname.startsWith("/kits/") ? pathname.replace(/-workspace$/, "") : pathname;
}

export function getDocumentationSpace(spaces: DocumentationSpace[], pathname: string) {
  pathname = normalizeDocumentationPath(pathname);
  const matched = spaces.find((space) =>
    space.sections.some((section) => section.links.some((link) => link.url === pathname)),
  );
  if (matched?.href === "/kits" && pathname.startsWith("/kits/")) {
    const installation = matched.sections.find((section) =>
      section.links.some((link) => link.url === pathname),
    );
    const docs = installation?.kit
      ? spaces.find((space) => space.href === `/docs/kits/${installation.kit}`)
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
          installation,
        ],
      };
    }
  }
  return (
    matched ??
    spaces.find((space) => space.href !== "/docs" && pathname.startsWith(`${space.href}/`)) ??
    spaces[0]
  );
}

type Crumb = { title: string; href?: string };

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
  const crumbs: Crumb[] = [{ title: "Documentation", href: "/docs" }];
  if (!space) return crumbs;
  if (space.href !== "/docs")
    crumbs.push({ title: space.href === "/kits" ? "Kit catalog" : space.title, href: space.href });
  if (pathname === space.href)
    return crumbs.map((crumb, index) =>
      index === crumbs.length - 1 ? { title: crumb.title } : crumb,
    );
  const group = space.sections.find((section) =>
    section.links.some((link) => link.url === pathname),
  );
  if (!group) return crumbs;
  if (space.href === "/docs" && group.title !== "Overview") crumbs.push({ title: group.title });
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
    space.href.startsWith("/docs/kits/") &&
    group.title !== "Basics" &&
    trail[0]?.title !== group.title
  ) {
    const parent = group.items.find((item) => item.title === group.title);
    crumbs.push({ title: group.title, ...(parent?.url ? { href: parent.url } : {}) });
  }
  for (const [index, item] of trail.entries()) {
    crumbs.push({
      title: item.title,
      ...(index < trail.length - 1 && item.url ? { href: item.url } : {}),
    });
  }
  return crumbs;
}
