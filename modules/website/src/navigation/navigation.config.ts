export const githubUrl = "https://github.com/jayantrohila57/feature-kit";

export const siteRoutes = {
  home: { title: "Home", href: "/" },
  docs: { title: "Documentation", href: "/docs" },
  kits: { title: "Kits", href: "/kits" },
  importer: { title: "Import Builder", href: "/import" },
} as const;

export const siteLinks = [siteRoutes.docs, siteRoutes.kits, siteRoutes.importer] as const;
