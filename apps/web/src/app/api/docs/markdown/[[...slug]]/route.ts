import { source } from "@/lib/source";

type RouteContext = { params: Promise<{ slug?: string[] }> };

export async function GET(_request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const page = source.getPage(slug);
  if (!page) return new Response("Not found", { status: 404 });
  try {
    return new Response(await page.data.getText("raw"), {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
