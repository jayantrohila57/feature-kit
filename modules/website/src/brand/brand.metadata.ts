import type { Metadata } from "next";
import { SITE_NAME } from "./brand.constants";

/** Public HTML identity. Keep canonical and social metadata aligned with the
 * route-specific title and preserve its machine-readable alternate. */
export function publicPageMetadata({
  path,
  title,
  description,
  markdown,
  absoluteTitle = false,
}: {
  path: string;
  title: string;
  description: string;
  markdown?: string;
  absoluteTitle?: boolean;
}): Metadata {
  const socialTitle = absoluteTitle ? title : `${title} · ${SITE_NAME}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: path,
      types: {
        "text/plain": [
          markdown
            ? { url: markdown, title: "Readable Markdown" }
            : { url: "/llms.txt", title: "AI documentation index" },
        ],
      },
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: SITE_NAME,
      title: socialTitle,
      description,
      url: path,
      // Explicit route metadata replaces Next's inherited file-based image
      // metadata, so retain the existing branded image route and dimensions.
      images: [
        { url: "/opengraph-image", alt: SITE_NAME, type: "image/png", width: 1200, height: 630 },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [
        { url: "/twitter-image", alt: SITE_NAME, type: "image/png", width: 1200, height: 630 },
      ],
    },
  };
}
