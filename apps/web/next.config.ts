import { createMDX } from "@packages/fumadocs/next";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@packages/ui",
    "@packages/fumadocs",
    "@modules/documentation",
    "@modules/website",
    "@modules/registry",
  ],
};

export default createMDX()(nextConfig);
