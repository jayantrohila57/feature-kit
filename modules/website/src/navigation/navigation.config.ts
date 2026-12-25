export const githubUrl = "https://github.com/jayantrohila57/feature-kit";

export const siteRoutes = {
  home: { title: "Home", href: "/" },
  docs: { title: "Documentation", href: "/docs" },
  installation: { title: "Installation", href: "/docs/installation" },
  contributing: { title: "Contributing", href: "/docs/contributing" },
  changelog: { title: "Changelog", href: "/docs/changelog" },
  kits: { title: "Kits", href: "/kits" },
  importer: { title: "Import Builder", href: "/import" },
} as const;

export const siteLinks = [siteRoutes.docs, siteRoutes.kits, siteRoutes.importer] as const;
