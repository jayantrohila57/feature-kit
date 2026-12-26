export const githubUrl = "https://github.com/jayantrohila57/feature-kit";
export const sponsorUrl = "https://github.com/sponsors/jayantrohila57";

export const siteRoutes = {
  home: { title: "Home", href: "/" },
  docs: { title: "Documentation", href: "/docs" },
  installation: { title: "Installation", href: "/docs/installation" },
  contributing: { title: "Contributing", href: "/docs/contributing" },
  changelog: { title: "Changelog", href: "/docs/changelog" },
  kits: { title: "Kits", href: "/kits" },
  plugins: { title: "Plugins", href: "/plugins" },
  components: { title: "Components", href: "/components" },
  blocks: { title: "Browse blocks", href: "/blocks" },
  importer: { title: "Import Builder", href: "/import" },
  pricing: { title: "Pricing", href: "/pricing" },
} as const;

export const siteLinks = [
  siteRoutes.docs,
  siteRoutes.components,
  siteRoutes.kits,
  siteRoutes.plugins,
  siteRoutes.importer,
  siteRoutes.pricing,
] as const;
