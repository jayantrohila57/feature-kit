import { source } from "@/lib/source";

// Docs are versioned with the site. Emit the raw Markdown at build time,
// rather than reading an authored file from a serverless runtime bundle.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return source.generateParams();
}

type RouteContext = { params: Promise<{ slug?: string[] }> };

export async function GET(_request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const page = source.getPage(slug);
  if (!page) return new Response("Not found", { status: 404 });

  return new Response(await page.data.getText("raw"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
