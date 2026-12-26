import { docsMarkdownApiPath } from "../markdown/markdown.path";
import { toPublicDocumentationPath } from "./content.routes";
import { source } from "./content.source";

export function getDocumentationPages() {
  return source.getPages().map((page) => ({
    url: toPublicDocumentationPath(page.url),
    slugs: page.slugs,
    title: page.data.title,
    description: page.data.description,
    markdownPath: docsMarkdownApiPath(page.slugs),
  }));
}
export function getDocumentationParams() {
  return source.generateParams();
}
