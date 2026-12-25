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
    return [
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
    "@features/form-kit",
    "@features/blocks",
  ],
};

export default createMDX()(nextConfig);
