import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { source } from "../content/index";
import { docsMarkdownApiPath } from "../markdown/index";
import { getMDXComponents, MdxLink } from "../mdx/index";
import { DocsPageActions } from "./page.actions";
import { DocsPageFooter } from "./page.footer";
import { getDocsFooterItems } from "./page.footer-items";
import { DocsToc } from "./page.toc";

export default async function Page(props: { params: Promise<{ slug?: string[] }> }) {
  const { slug } = await props.params;
  const page = source.getPage(slug);
  if (!page) notFound();
  const { body: MDX, toc } = await page.data.load();
  const { previous, next } = getDocsFooterItems(slug);
  return (
    <div className="mx-auto grid max-w-6xl min-w-0 gap-8 px-5 py-9 md:px-9 xl:grid-cols-[minmax(0,1fr)_14rem]">
      <article className="min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-3xl font-semibold tracking-tight">{page.data.title}</h1>
          <DocsPageActions markdownUrl={docsMarkdownApiPath(slug)} pagePath={page.url} />
        </div>
        <p className="mt-2 text-base text-muted-foreground">{page.data.description}</p>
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
