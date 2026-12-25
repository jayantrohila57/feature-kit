import { source } from "./content.source";

type TreeNode = (typeof source.pageTree.children)[number];

export type DocumentationLink = { title: string; url: string };
export type DocumentationSection = { title: string; links: DocumentationLink[] };

export function getDocumentationSections(): DocumentationSection[] {
  const pages = new Map(source.getPages().map((page) => [page.url, page.data.title]));
  const sections: DocumentationSection[] = [];
  let current: DocumentationSection = { title: "Overview", links: [] };

  function add(node: TreeNode, links: DocumentationLink[]) {
    if (node.type === "page") {
      const title = pages.get(node.url);
      if (title) links.push({ title, url: node.url });
    } else if (node.type === "folder") {
      if (node.index) add(node.index, links);
      for (const child of node.children) add(child, links);
    }
  }

  function flush() {
    if (current.links.length) sections.push(current);
  }

  for (const node of source.pageTree.children) {
    if (node.type === "folder") {
      flush();
      current = { title: typeof node.name === "string" ? node.name : "Documentation", links: [] };
      add(node, current.links);
      flush();
      current = { title: "Overview", links: [] };
    } else if (node.type === "separator") {
      flush();
      current = { title: typeof node.name === "string" ? node.name : "Documentation", links: [] };
    } else {
      add(node, current.links);
    }
  }
  flush();
  return sections;
}
