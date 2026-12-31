import { cn } from "@packages/ui/lib/utils";
import { ArrowUpRight, BookOpen, Box, Braces, Heart, Plus, Scale, Terminal } from "lucide-react";
import Link from "next/link";
import { LayeredSurface, layeredSurfaceInner } from "../catalog/catalog.layered-surface";
import { GitHubIcon, githubUrl, siteRoutes, sponsorUrl } from "../navigation/index";
import { FeatureKitBrandLink, GitHubNavLink, HeaderActionCell } from "./chrome.header";

const footerGroups = [
  {
    title: "Documentation",
    icon: BookOpen,
    links: [
      { title: "Introduction", href: siteRoutes.docs.href },
      { title: "Installation", href: siteRoutes.installation.href },
      { title: "Contributing", href: siteRoutes.contributing.href },
      { title: "Changelog", href: siteRoutes.changelog.href },
    ],
  },
  {
    title: "Kits",
    icon: Box,
    links: [
      { title: "Field Kit", href: "/kits/field-kit/guide" },
      { title: "Form Kit", href: "/kits/form-kit/guide" },
      { title: "Shell Kit", href: "/kits/shell-kit/guide" },
      { title: "Action Kit", href: "/kits/action-kit/guide" },
      { title: "Uploader Kit", href: "/kits/uploader-kit/guide" },
      { title: "Breadcrumbs Kit", href: "/kits/breadcrumbs-kit/guide" },
      { title: "Filter Kit", href: "/kits/filter-kit/guide" },
      { title: "Pagination Kit", href: "/kits/pagination-kit/guide" },
      { title: "Listing Kit", href: "/kits/listing-kit/guide" },
      siteRoutes.plugins,
      { title: "Feature catalog", href: siteRoutes.kits.href },
      { title: "Components", href: siteRoutes.components.href },
      { title: "Examples", href: "/docs/examples" },
    ],
  },
  {
    title: "Project",
    icon: Terminal,
    links: [
      { title: "Import Builder", href: siteRoutes.importer.href },
      { title: "Pricing", href: siteRoutes.pricing.href },
      { title: "GitHub repository", href: githubUrl },
    ],
  },
] as const;

const row = "flex h-[var(--chrome-row-height)] min-w-0 items-center text-sm";
const linkStyle =
  "transition-colors hover:bg-hover-surface hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";
const footerLink =
  "site-nav-item flex min-w-0 items-center gap-2 text-sm text-muted-foreground hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";

/** One sitewide sponsorship call to action, outside every page's sticky rails. */
export function PreFooterSponsor() {
  return (
    <>
      <div
        aria-hidden
        data-site-pre-footer-gap
        className="h-[var(--site-header-height)] shrink-0 border-t border-border bg-secondary/30"
      />
      <section
        aria-label="Support Feature Kit"
        data-site-pre-footer-sponsor
        className="site-container border-t border-border py-[var(--site-gutter)]"
      >
        <LayeredSurface className="my-0">
          <div
            className={cn(
              layeredSurfaceInner,
              "flex flex-col gap-4 bg-primary p-4 text-primary-foreground sm:flex-row sm:items-center sm:justify-between sm:p-5",
            )}
          >
            <div className="min-w-0 space-y-1">
              <h2 className="flex items-center gap-2 text-base font-semibold">
                <Heart aria-hidden className="size-4 shrink-0" />
                Support Feature Kit
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed">
                If Feature Kit saves you time, help maintain its open-source features and
                documentation through GitHub Sponsors.
              </p>
            </div>
            <a
              href={sponsorUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Sponsor Feature Kit on GitHub (opens in a new tab)"
              className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 self-start rounded-md bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground sm:self-center"
            >
              <GitHubIcon aria-hidden className="size-4 shrink-0" />
              Sponsor on GitHub <ArrowUpRight aria-hidden className="size-4 shrink-0" />
            </a>
          </div>
        </LayeredSurface>
        <LayeredSurface className="my-0 mt-3">
          <div
            data-site-sponsor-logo-placeholder
            className={cn(
              layeredSurfaceInner,
              "flex flex-col items-center justify-center gap-1 bg-secondary/20 px-4 py-5 text-center",
            )}
          >
            <a
              href={sponsorUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Add your logo by sponsoring (opens in a new tab)"
              className="inline-flex size-10 items-center justify-center rounded-md bg-background text-foreground transition-colors hover:bg-hover-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Plus aria-hidden className="size-5" />
            </a>
            <p className="text-lg font-semibold tracking-tight text-foreground">Your logo here</p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Support Feature Kit and have your logo featured here.
            </p>
          </div>
        </LayeredSurface>
      </section>
    </>
  );
}

export function LandingFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-background">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[var(--docs-sidebar-width)_repeat(3,minmax(0,1fr))] sm:[&>*:nth-child(odd)]:border-e lg:[&>*:not(:last-child)]:border-e">
        <div className="min-w-0 border-b border-border">
          <div className={row}>
            <FeatureKitBrandLink split />
          </div>
          <div className="space-y-4 px-3 py-5">
            <p className="text-sm leading-relaxed text-muted-foreground">
              Reusable application features for React and Next.js, distributed as source code. Own
              the implementation and focus on your product.
            </p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="size-1.5 shrink-0 rounded-full bg-primary" aria-hidden /> Open source
            </div>
          </div>
        </div>
        {footerGroups.map((group) => (
          <nav
            key={group.title}
            aria-label={`Footer: ${group.title}`}
            className="flex min-w-0 flex-col border-b border-border px-3 py-3 lg:px-4"
          >
            <p className="flex min-h-8 shrink-0 items-center gap-2 px-3 text-sm font-semibold">
              <span className="icon-box icon-box-ghost" aria-hidden>
                <group.icon />
              </span>
              <span className="min-w-0 truncate">{group.title}</span>
            </p>
            <ul className="mt-1 flex-1">
              {group.links.map((link) => {
                const external = link.href.startsWith("https://");
                const contents = (
                  <>
                    <span className="min-w-0 flex-1 truncate ps-7">{link.title}</span>
                    {external && <ArrowUpRight className="size-3 shrink-0" aria-hidden />}
                  </>
                );
                const className = footerLink;
                return (
                  <li key={link.href}>
                    {external ? (
                      <a href={link.href} target="_blank" rel="noreferrer" className={className}>
                        {contents}
                      </a>
                    ) : (
                      <Link href={link.href} className={className}>
                        {contents}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
        ))}
      </div>
      <div className="flex flex-col text-xs text-muted-foreground sm:flex-row sm:items-stretch">
        <div className="flex min-h-[var(--chrome-row-height)] min-w-0 flex-1 items-center border-b border-border px-3 sm:border-b-0">
          © 2026 Feature Kit contributors.
        </div>
        <div className="flex h-[var(--chrome-row-height)] shrink-0 items-stretch">
          <a
            href="/r/registry.json"
            className={cn(linkStyle, "flex min-w-0 flex-1 items-center gap-2 px-3 sm:flex-none")}
          >
            <span className="icon-box icon-box-ghost" aria-hidden>
              <Braces />
            </span>
            Registry JSON
          </a>
          <a
            href={`${githubUrl}/blob/main/LICENSE`}
            target="_blank"
            rel="noreferrer"
            className={cn(linkStyle, "flex min-w-0 flex-1 items-center gap-2 px-3 sm:flex-none")}
          >
            <span className="icon-box icon-box-ghost" aria-hidden>
              <Scale />
            </span>
            MIT License <ArrowUpRight aria-hidden className="size-3 shrink-0" />
          </a>
          <HeaderActionCell className="border-0">
            <GitHubNavLink iconOnly />
          </HeaderActionCell>
        </div>
      </div>
    </footer>
  );
}
