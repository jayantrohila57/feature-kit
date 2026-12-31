import { createMDX } from "@packages/fumadocs/next";
import type { NextConfig } from "next";

const legacyDocumentationRoutes = {
  "getting-started/requirements": "/docs/installation#requirements",
  "getting-started/single-app": "/docs/installation#single-application",
  "getting-started/monorepo": "/docs/installation#monorepo",
  "using-kits/registry": "/docs/installation#registry",
  "using-kits/dependencies": "/docs/installation#dependencies",
  "using-kits/updates": "/docs/installation#updates-and-ownership",
  "contributing/architecture": "/docs/contributing#architecture",
  "contributing/authoring": "/docs/contributing#authoring-a-feature",
} as const;

const nextConfig: NextConfig = {
  redirects() {
    const movedFields = [
      ...["/docs/kits/field-kit/basic-fields", "/kits/field-kit/guide/basic-fields"].flatMap(
        (source) => [
          { source, destination: "/plugins", permanent: true },
          { source: `${source}/:field`, destination: "/plugins/:field", permanent: true },
        ],
      ),
      ...["/docs/kits/form-kit/fields", "/kits/form-kit/guide/fields"].flatMap((source) => [
        { source, destination: "/kits/form-kit/guide/field-binding", permanent: true },
        {
          source: `${source}/optional-plugins`,
          destination: "/kits/form-kit/guide/plugin-form",
          permanent: true,
        },
        { source: `${source}/:field`, destination: "/plugins/:field", permanent: true },
      ]),
      {
        source: "/api/docs/markdown/kits/field-kit/basic-fields",
        destination: "/api/docs/markdown/plugins",
        permanent: true,
      },
      {
        source: "/api/docs/markdown/kits/field-kit/basic-fields/:field",
        destination: "/api/docs/markdown/plugins/:field",
        permanent: true,
      },
      {
        source: "/api/docs/markdown/kits/form-kit/fields",
        destination: "/api/docs/markdown/kits/form-kit/field-binding",
        permanent: true,
      },
      {
        source: "/api/docs/markdown/kits/form-kit/fields/optional-plugins",
        destination: "/api/docs/markdown/kits/form-kit/plugin-form",
        permanent: true,
      },
      {
        source: "/api/docs/markdown/kits/form-kit/fields/:field",
        destination: "/api/docs/markdown/plugins/:field",
        permanent: true,
      },
    ];
    return [
      ...movedFields,
      {
        source: "/docs/uploader",
        destination: "/kits/uploader-kit/guide#migrating-the-legacy-uploader",
        permanent: true,
      },
      {
        source: "/docs/examples/layout/shell-top-nav",
        destination: "/kits/shell-kit/guide#top-navigation-only",
        permanent: true,
      },
      { source: "/docs/plugins/:path*", destination: "/plugins/:path*", permanent: true },
      { source: "/docs/components/:path*", destination: "/components/:path*", permanent: true },
      {
        source: "/docs/kits/field-kit/:path*",
        destination: "/kits/field-kit/guide/:path*",
        permanent: true,
      },
      {
        source: "/docs/kits/form-kit/:path*",
        destination: "/kits/form-kit/guide/:path*",
        permanent: true,
      },
      {
        source: "/docs/kits/breadcrumbs-kit/:path*",
        destination: "/kits/breadcrumbs-kit/guide/:path*",
        permanent: true,
      },
      {
        source: "/docs/kits/uploader-kit/:path*",
        destination: "/kits/uploader-kit/guide/:path*",
        permanent: true,
      },
      {
        source: "/docs/kits/action-kit/:path*",
        destination: "/kits/action-kit/guide/:path*",
        permanent: true,
      },
      {
        source: "/docs/kits/shell-kit/:path*",
        destination: "/kits/shell-kit/guide/:path*",
        permanent: true,
      },
      ...["filter-kit", "pagination-kit", "listing-kit"].map((kit) => ({
        source: `/docs/kits/${kit}/:path*`,
        destination: `/kits/${kit}/guide/:path*`,
        permanent: true,
      })),
      ...Object.entries(legacyDocumentationRoutes).flatMap(([path, destination]) => [
        { source: `/docs/${path}`, destination, permanent: true },
        {
          source: `/api/docs/markdown/${path}`,
          destination: destination.replace(/#.*$/, "").replace("/docs/", "/api/docs/markdown/"),
          permanent: true,
        },
      ]),
      { source: "/docs/getting-started", destination: "/docs/installation", permanent: true },
      { source: "/docs/using-kits", destination: "/docs/installation#registry", permanent: true },
    ];
  },
  transpilePackages: [
    "@packages/ui",
    "@packages/fumadocs",
    "@modules/documentation",
    "@modules/website",
    "@modules/registry",
    "@features/field-kit",
    "@features/plugins",
    "@features/form-kit",
    "@features/shell-kit",
    "@features/action-kit",
    "@features/uploader-kit",
    "@features/breadcrumbs-kit",
  ],
};

export default createMDX()(nextConfig);
