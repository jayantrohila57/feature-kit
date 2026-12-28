import {
  getRegisteredItems,
  getRegistryDependencyNames,
  getRegistryItemRole,
  isFieldPlugin,
  type RegistryCatalogItem,
} from "@modules/registry";
import { BookOpen, Bot, Boxes, PackagePlus } from "lucide-react";
import { createElement, type ReactNode } from "react";
import { toPublicDocumentationPath } from "./content.routes";
import { getDocumentationSpace } from "./content.selection";
import { source } from "./content.source";

type TreeNode = (typeof source.pageTree.children)[number];
type Folder = Extract<TreeNode, { type: "folder" }>;

export type DocumentationLink = { title: string; url: string };
export type DocumentationItem = {
  title: string;
  icon?: ReactNode;
  url?: string;
  children: DocumentationItem[];
};
export type DocumentationSection = {
  title: string;
  /** Group index promoted from an identically named folder. */
  url?: string;
  /** Owner for registry catalog sections; used to surface the matching docs sidebar. */
  kit?: string;
  icon?: ReactNode;
  items: DocumentationItem[];
  links: DocumentationLink[];
};
export type DocumentationSpace = {
  title: string;
  description: string;
  href: string;
  icon?: ReactNode;
  sections: DocumentationSection[];
};

function label(name: ReactNode, fallback: string) {
  return typeof name === "string" ? name : fallback;
}

function flatten(items: DocumentationItem[]): DocumentationLink[] {
  return items.flatMap((item) => [
    ...(item.url ? [{ title: item.title, url: item.url }] : []),
    ...flatten(item.children),
  ]);
}

export function getDocumentationSpaces(): DocumentationSpace[] {
  const pages = new Map(source.getPages().map((page) => [page.url, page.data.title]));
  function toItem(node: TreeNode): DocumentationItem | undefined {
    if (node.type === "page") {
      const title = pages.get(node.url);
      return title
        ? {
            title: node.url.endsWith("/toggle-group") ? "Toggle group" : title,
            url: toPublicDocumentationPath(node.url),
            icon: node.icon,
            children: [],
          }
        : undefined;
    }
    if (node.type !== "folder" || node.root) return undefined;
    const children = node.children.flatMap((child) => {
      const item = toItem(child);
      return item ? [item] : [];
    });
    const url = node.index ? toPublicDocumentationPath(node.index.url) : undefined;
    if (!url && !children.length) return undefined;
    return {
      title: label(node.name, "Documentation"),
      icon: node.icon,
      ...(url ? { url } : {}),
      children,
    };
  }

  function sections(nodes: TreeNode[], initialTitle: string): DocumentationSection[] {
    const result: DocumentationSection[] = [];
    let title = initialTitle;
    let items: DocumentationItem[] = [];
    function flush() {
      if (items.length) {
        const [only] = items;
        // A separator and its identically named indexed folder describe one destination.
        if (items.length === 1 && only?.title === title && only.url && only.children.length) {
          result.push({
            title,
            url: only.url,
            icon: only.icon,
            items: only.children,
            links: flatten(items),
          });
        } else {
          result.push({ title, items, links: flatten(items) });
        }
      }
      items = [];
    }
    for (const node of nodes) {
      if (node.type === "separator") {
        flush();
        title = label(node.name, "Documentation");
        continue;
      }
      const item = toItem(node);
      if (!item) continue;
      if (node.type === "folder" && !item.url) {
        flush();
        // Fumadocs may expose an explicitly listed index as a regular child
        // rather than folder.index. Promote that exact destination as well.
        const index = item.children.find(
          (child) => child.title === item.title && child.url && !child.children.length,
        );
        result.push({
          title: item.title,
          ...(index?.url ? { url: index.url } : {}),
          icon: item.icon,
          items: index ? item.children.filter((child) => child !== index) : item.children,
          links: flatten(item.children),
        });
        title = initialTitle;
      } else {
        items.push(item);
      }
    }
    flush();
    return result;
  }

  const spaces: DocumentationSpace[] = [
    {
      title: "Documentation",
      description: "Getting started and guides",
      href: "/docs",
      sections: sections(
        source.pageTree.children.filter((node) => node.type !== "folder"),
        "Overview",
      ),
    },
  ];

  const registry = getRegisteredItems().filter((item) => getRegistryItemRole(item) !== "block");
  const canonical = registry.filter(
    (item) =>
      item.meta?.featureKit?.layout !== "monorepo" ||
      !registry.some((other) => other.name === item.name.replace(/-workspace$/, "")),
  );
  const groups = new Map<string, RegistryCatalogItem[]>();
  for (const item of canonical) {
    const kit = isFieldPlugin(item) ? "plugins" : (item.meta?.featureKit?.kit ?? item.name);
    const items = groups.get(kit) ?? [];
    items.push(item);
    groups.set(kit, items);
  }
  const catalogOverview: DocumentationItem[] = [{ title: "All kits", url: "/kits", children: [] }];
  spaces.push({
    title: "Kit catalog",
    description: "Installable capabilities",
    href: "/kits",
    sections: [
      { title: "Overview", items: catalogOverview, links: flatten(catalogOverview) },
      ...Array.from(groups, ([kit, items]) => {
        if (kit === "plugins") {
          const links = items.map((item) => ({
            title: item.title ?? item.name,
            url: `/kits/${item.name}`,
          }));
          return {
            title: "Plugins",
            kit,
            items: [{ title: "Browse field plugins", url: "/plugins", children: [] }],
            links,
          };
        }
        const full = items.find((item) => getRegistryItemRole(item) === "kit");
        const included = new Set(full ? getRegistryDependencyNames(full) : []);
        const link = (item: RegistryCatalogItem): DocumentationItem => ({
          title: item.title ?? item.name,
          url: `/kits/${item.name}`,
          children: [],
        });
        const shared = items.filter((item) => getRegistryItemRole(item) === "core").map(link);
        const bundled = items
          .filter((item) => getRegistryItemRole(item) === "plugin" && included.has(item.name))
          .map(link);
        const optional = items
          .filter((item) => getRegistryItemRole(item) === "plugin" && !included.has(item.name))
          .map(link);
        const tree: DocumentationItem[] = [
          ...(full ? [{ ...link(full), title: "Full kit" }] : []),
          ...(shared.length ? [{ title: "Shared core", children: shared }] : []),
          ...(bundled.length ? [{ title: "Bundled capabilities", children: bundled }] : []),
          ...(optional.length ? [{ title: "Optional capabilities", children: optional }] : []),
        ];
        return {
          title: kit === "plugins" ? "Plugins" : (full?.title ?? kit),
          kit,
          items: tree,
          links: flatten(tree),
        };
      }),
    ],
  });

  function discover(nodes: TreeNode[]) {
    for (const node of nodes) {
      if (node.type !== "folder") continue;
      if (node.root) {
        const folder: Folder = node;
        const groups = sections(
          [...(folder.index ? [folder.index] : []), ...folder.children],
          "Basics",
        );
        const href = groups[0]?.links[0]?.url;
        if (href) {
          spaces.push({
            title: label(folder.name, "Kit"),
            description: label(folder.description, "Kit documentation"),
            icon: folder.icon,
            href,
            sections: groups,
          });
        }
      }
      discover(node.children);
    }
  }
  discover(source.pageTree.children);
  const builderLinks: DocumentationItem[] = [
    {
      title: "Installation guide",
      url: "/docs/installation",
      icon: createElement(BookOpen),
      children: [],
    },
    { title: "Registry catalog", url: "/kits", icon: createElement(Boxes), children: [] },
    { title: "AI agents", url: "/docs/ai-agents", icon: createElement(Bot), children: [] },
  ];
  spaces.push({
    title: "Import Builder",
    description: "Choose a layout and installable capabilities",
    href: "/import",
    icon: createElement(PackagePlus),
    sections: [{ title: "Useful links", items: builderLinks, links: flatten(builderLinks) }],
  });
  return spaces;
}

export function getDocumentationSections(pathname = "/docs"): DocumentationSection[] {
  return getDocumentationSpace(getDocumentationSpaces(), pathname)?.sections ?? [];
}
