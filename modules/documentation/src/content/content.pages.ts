import { source } from "./content.source";
export function getDocumentationPages() {
  return source.getPages().map((page) => ({ url: page.url }));
}
export function getDocumentationParams() {
  return source.generateParams();
}
