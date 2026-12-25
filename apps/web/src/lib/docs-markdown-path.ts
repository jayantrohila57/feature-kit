export function docsMarkdownApiPath(slug: string[] | undefined): string {
  if (!slug?.length) {
    return "/api/docs/markdown";
  }
  return `/api/docs/markdown/${slug.map(encodeURIComponent).join("/")}`;
}
