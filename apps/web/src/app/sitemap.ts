import { getDocumentationPages, getKitPaths } from "@modules/documentation/server";
import { siteRoutes } from "@modules/website/navigation";
import { getSiteOrigin } from "@modules/website/origin";
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = getSiteOrigin();

  const docsEntries: MetadataRoute.Sitemap = getDocumentationPages().map((page) => ({
    url: `${origin}${page.url}`,
  }));

  return [
    {
      url: `${origin}${siteRoutes.home.href}`,
    },
    { url: `${origin}${siteRoutes.kits.href}` },
    { url: `${origin}${siteRoutes.blocks.href}` },
    { url: `${origin}${siteRoutes.importer.href}` },
    { url: `${origin}${siteRoutes.pricing.href}` },
    ...docsEntries,
    ...getKitPaths().map((path) => ({ url: `${origin}${path}` })),
  ];
}
