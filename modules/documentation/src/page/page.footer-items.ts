import { getDocumentationSections, source, toPublicDocumentationPath } from "../content/index";

export type DocsFooterItem = {
  name: string;
  description?: string | undefined;
  url: string;
};

export function getDocsFooterItems(slug?: string[]): {
  previous?: DocsFooterItem | undefined;
  next?: DocsFooterItem | undefined;
} {
  const currentUrl = toPublicDocumentationPath(slug?.length ? `/docs/${slug.join("/")}` : "/docs");
  const orderedUrls = getDocumentationSections(currentUrl).flatMap((section) =>
    section.links.map((page) => page.url),
  );
  const byUrl = new Map(
    source.getPages().map((page) => [toPublicDocumentationPath(page.url), page]),
  );
  const pages = orderedUrls.flatMap((url) => {
    const page = byUrl.get(url);
    return page ? [page] : [];
  });
  const index = pages.findIndex((page) => toPublicDocumentationPath(page.url) === currentUrl);
  if (index === -1) {
    return {};
  }

  const toItem = (page: (typeof pages)[number]): DocsFooterItem => {
    const item: DocsFooterItem = {
      name: page.data.title,
      url: toPublicDocumentationPath(page.url),
    };
    if (page.data.description) {
      item.description = page.data.description;
    }
    return item;
  };

  const previousPage = index > 0 ? pages[index - 1] : undefined;
  const nextPage = index < pages.length - 1 ? pages[index + 1] : undefined;

  return {
    previous: previousPage ? toItem(previousPage) : undefined,
    next: nextPage ? toItem(nextPage) : undefined,
  };
}
