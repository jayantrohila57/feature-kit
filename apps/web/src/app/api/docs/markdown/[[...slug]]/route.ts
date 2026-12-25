import { getDocumentationMarkdown, getDocumentationParams } from "@modules/documentation/server";

// Docs are versioned with the site. Emit the readable Markdown at build time,
// rather than reading an authored file from a serverless runtime bundle.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getDocumentationParams();
}

type RouteContext = { params: Promise<{ slug?: string[] }> };

export async function GET(_request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const markdown = await getDocumentationMarkdown(slug);
  if (markdown === null) return new Response("Not found", { status: 404 });

  return new Response(markdown, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
