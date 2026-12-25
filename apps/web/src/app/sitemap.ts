import { getDocumentationPages } from "@modules/documentation/server";
import { getSiteOrigin } from "@modules/website/brand";
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = getSiteOrigin();

  const docsEntries: MetadataRoute.Sitemap = getDocumentationPages().map((page) => ({
    url: `${origin}${page.url}`,
  }));

  return [
    {
      url: `${origin}/`,
    },
    ...docsEntries,
  ];
}
