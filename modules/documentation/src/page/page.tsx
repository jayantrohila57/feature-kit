import { publicPageMetadata } from "@modules/website/brand";
import { cn } from "@packages/ui/lib/utils";
import { ArrowDown } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { toPublicDocumentationPath } from "../content/content.routes";
import { getDocumentationSections, source } from "../content/index";
import { docsMarkdownApiPath } from "../markdown/index";
import { getMDXComponents, MdxLink } from "../mdx/index";
import { getDocHeadingAliases } from "../mdx/mdx.components";
import { DocsPageActions } from "./page.actions";
import { DocsPageFooter } from "./page.footer";
import { getDocsFooterItems } from "./page.footer-items";
import { documentationTitle } from "./page.metadata";
import { DocsToc, DocsTocProvider } from "./page.toc";

export default async function Page(props: { params: Promise<{ slug?: string[] }> }) {
  const { slug } = await props.params;
  const page = source.getPage(slug);
  if (!page) notFound();
  const publicPath = toPublicDocumentationPath(page.url);
  const { body: MDX, toc } = await page.data.load();
  const firstPreview = toc.find(
    (item) =>
      typeof item.title === "string" &&
      /^(preview|examples?|try|live examples?|interactive examples?)\b/i.test(item.title),
  );
  const { previous, next } = getDocsFooterItems(slug);
  const section = getDocumentationSections(publicPath).find((group) =>
    group.links.some((link) => link.url === publicPath),
  );
  return (
    <DocsTocProvider toc={toc}>
      <div
        className={cn(
          "-mx-[var(--site-gutter)] grid min-w-0 flex-1 items-stretch bg-background",
          toc.length && "min-[1440px]:grid-cols-[minmax(0,1fr)_var(--docs-toc-width)]",
        )}
      >
        <article className="min-w-0 bg-background">
          <header className="docs-article-header grid gap-3 py-5 sm:gap-4 sm:pt-7 sm:pb-3">
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
              <p className="min-w-0 flex-1 text-xs font-semibold uppercase tracking-wide text-link">
                {section?.title ?? "Documentation"}
              </p>
              <DocsPageActions markdownUrl={docsMarkdownApiPath(slug)} pagePath={publicPath} />
            </div>
            <div className="grid min-w-0 gap-2">
              <h1 className="break-words text-3xl font-semibold tracking-tight sm:text-4xl">
                {page.data.title}
              </h1>
              <p className="text-base leading-relaxed text-muted-foreground">
                {page.data.description}
              </p>
            </div>
            {firstPreview && (
              <a
                href={firstPreview.url}
                className="inline-flex w-fit items-center gap-1.5 rounded-md px-1 py-1 text-xs font-medium text-link hover:bg-hover-surface hover:underline focus-visible:outline-2 focus-visible:outline-ring min-[1440px]:hidden"
              >
                <ArrowDown aria-hidden className="size-3.5" /> Jump to live preview
              </a>
            )}
          </header>
          <DocsToc toc={toc} mobile />
          <div className="mdx-content">
            <MDX
              components={getMDXComponents(
                {
                  a: ({ href, ...props }) => (
                    <MdxLink
                      href={
                        href ? toPublicDocumentationPath(source.resolveHref(href, page)) : undefined
                      }
                      {...props}
                    />
                  ),
                },
                getDocHeadingAliases(page.url),
              )}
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
  return publicPageMetadata({
    path: toPublicDocumentationPath(page.url),
    title: documentationTitle(page.data.title, page.slugs),
    description: page.data.description ?? "Feature Kit documentation.",
    markdown: docsMarkdownApiPath(slug),
  });
}
