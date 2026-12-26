import { source } from "../content/index";
import markdown from "./markdown.generated.json";

const pages: Record<string, string> = markdown;

export async function getDocumentationMarkdown(slug?: string[]) {
  const page = source.getPage(slug);
  if (!page) return null;
  const key = page.slugs.join("/");
  if (!Object.hasOwn(pages, key)) throw new Error(`Missing readable Markdown: ${key}`);
  return pages[key] ?? null;
}
