import { source } from "../content/index";
export async function getDocumentationMarkdown(slug?: string[]) {
  const page = source.getPage(slug);
  return page ? page.data.getText("raw") : null;
}
