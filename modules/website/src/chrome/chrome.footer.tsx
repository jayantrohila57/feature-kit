import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { LambdaIcon } from "../brand/index";
import { githubUrl, siteRoutes } from "../navigation/index";

const footerGroups = [
  {
    title: "Get started",
    links: [
      { title: "Introduction", href: siteRoutes.docs.href },
      { title: "Requirements", href: "/docs/getting-started/requirements" },
      { title: "Single application", href: "/docs/getting-started/single-app" },
      { title: "Monorepo", href: "/docs/getting-started/monorepo" },
    ],
  },
  {
    title: "Learn the system",
    links: [
      { title: "Registry", href: "/docs/using-kits/registry" },
      { title: "Dependencies", href: "/docs/using-kits/dependencies" },
      { title: "Updates and ownership", href: "/docs/using-kits/updates" },
      { title: "Architecture", href: "/docs/contributing/architecture" },
    ],
  },
  {
    title: "Project",
    links: [
      { title: "Feature catalog", href: siteRoutes.kits.href },
      { title: "Import Builder", href: siteRoutes.importer.href },
      { title: "Authoring a feature", href: "/docs/contributing/authoring" },
      { title: "GitHub repository", href: githubUrl },
    ],
  },
] as const;

export function LandingFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-muted/15">
      <div className="site-container grid gap-9 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-10">
        <div className="max-w-xs space-y-3">
          <Link
            href={siteRoutes.home.href}
            aria-label="Feature Kits home"
            className="inline-flex items-center gap-2 text-base font-semibold"
          >
            <LambdaIcon className="size-6 text-link" /> Feature Kits
          </Link>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Reusable application features for React and Next.js, distributed as source code. Own the
            implementation and focus on your product.
          </p>
          <span className="inline-flex items-center gap-2 rounded-full border bg-background px-2.5 py-1 text-xs text-muted-foreground">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden /> Open source
          </span>
        </div>
        {footerGroups.map((group) => (
          <nav
            key={group.title}
            aria-label={`Footer: ${group.title}`}
            className="space-y-3 text-sm"
          >
            <p className="font-semibold">{group.title}</p>
            <ul className="space-y-2.5">
              {group.links.map((link) => (
                <li key={link.href}>
                  {link.href.startsWith("https://") ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.title}
                      <ArrowUpRight className="size-3" aria-hidden />
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.title}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-border">
        <div className="site-container flex flex-wrap items-center justify-between gap-3 py-4 text-xs text-muted-foreground">
          <span>© 2026 Feature Kit contributors.</span>
          <div className="flex items-center gap-4">
            <a href="/r/registry.json" className="transition-colors hover:text-foreground">
              Registry JSON
            </a>
            <a
              href={`${githubUrl}/blob/main/LICENSE`}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-foreground"
            >
              MIT License
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
