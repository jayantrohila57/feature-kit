import { cn } from "@packages/ui/lib/utils";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDocumentationSections, source } from "../content/index";
import { docsMarkdownApiPath } from "../markdown/index";
import { getMDXComponents, MdxLink } from "../mdx/index";
import { DocsPageActions } from "./page.actions";
import { DocsPageFooter } from "./page.footer";
import { getDocsFooterItems } from "./page.footer-items";
import { DocsToc, DocsTocProvider } from "./page.toc";

export default async function Page(props: { params: Promise<{ slug?: string[] }> }) {
  const { slug } = await props.params;
  const page = source.getPage(slug);
  if (!page) notFound();
  const { body: MDX, toc } = await page.data.load();
  const { previous, next } = getDocsFooterItems(slug);
  const section = getDocumentationSections(page.url).find((group) =>
    group.links.some((link) => link.url === page.url),
  );
  return (
    <DocsTocProvider toc={toc}>
      <div
        className={cn(
          "content-space grid min-w-0 flex-1 items-start gap-6",
          toc.length && "xl:grid-cols-[minmax(0,1fr)_var(--docs-toc-width)]",
        )}
      >
        <article className="min-w-0">
          {section && (
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-link">
              {section.title}
            </p>
          )}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h1 className="text-3xl font-semibold tracking-tight">{page.data.title}</h1>
            <DocsPageActions markdownUrl={docsMarkdownApiPath(slug)} pagePath={page.url} />
          </div>
          <p className="mt-2 text-base text-muted-foreground">{page.data.description}</p>
          <DocsToc toc={toc} mobile />
          <div className="mdx-content mt-7 border-t pt-4">
            <MDX
              components={getMDXComponents({
                a: ({ href, ...props }) => (
                  <MdxLink href={href ? source.resolveHref(href, page) : undefined} {...props} />
                ),
              })}
            />
          </div>
          <DocsPageFooter {...(previous ? { previous } : {})} {...(next ? { next } : {})} />
        </article>
        <DocsToc toc={toc} />
      </div>
    </DocsTocProvider>
  );
}
export function generateStaticParams() {
  return source.generateParams();
}
export async function generateMetadata(props: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const page = source.getPage(slug);
  if (!page) notFound();
  return { title: page.data.title, description: page.data.description };
}
