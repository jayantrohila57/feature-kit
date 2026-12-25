import { createFromSource } from "@packages/fumadocs/server";
import { source } from "./source";

export const { GET: searchDocumentation } = createFromSource(source);
export function getDocumentationPages() {
  return source.getPages().map((page) => ({ url: page.url }));
}
export function getDocumentationParams() {
  return source.generateParams();
}
export async function getDocumentationMarkdown(slug?: string[]) {
  const page = source.getPage(slug);
  return page ? page.data.getText("raw") : null;
}
