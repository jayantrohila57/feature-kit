import type { MetadataRoute } from "next";
import { getSiteOrigin } from "@/lib/site-url";
import { source } from "@/lib/source";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = getSiteOrigin();

  const docsEntries: MetadataRoute.Sitemap = source.getPages().map((page) => ({
    url: `${origin}${page.url}`,
  }));

  return [
    {
      url: `${origin}/`,
    },
    ...docsEntries,
  ];
}
