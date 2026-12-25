import { getSiteOrigin } from "@modules/website/origin";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const origin = getSiteOrigin();

  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/api/docs/markdown"],
      disallow: "/api/",
    },
    sitemap: `${origin}/sitemap.xml`,
  };
}
