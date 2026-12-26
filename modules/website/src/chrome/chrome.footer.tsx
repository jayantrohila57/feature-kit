import { cn } from "@packages/ui/lib/utils";
import {
  ArrowUpRight,
  BookOpen,
  Box,
  Braces,
  Download,
  FileText,
  GitPullRequest,
  History,
  Layers,
  ListChecks,
  Package,
  Scale,
  Terminal,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { githubUrl, siteRoutes } from "../navigation/index";
import { FeatureKitBrandLink, GitHubNavLink, HeaderActionCell } from "./chrome.header";

const footerGroups = [
  {
    title: "Documentation",
    icon: BookOpen,
    links: [
      { title: "Introduction", href: siteRoutes.docs.href, icon: FileText },
      { title: "Installation", href: siteRoutes.installation.href, icon: Download },
      { title: "Contributing", href: siteRoutes.contributing.href, icon: GitPullRequest },
      { title: "Changelog", href: siteRoutes.changelog.href, icon: History },
    ],
  },
  {
    title: "Kits",
    icon: Box,
    links: [
      { title: "Field Kit", href: "/docs/kits/field-kit", icon: Layers },
      { title: "Form Kit", href: "/docs/kits/form-kit", icon: ListChecks },
      { title: "Feature catalog", href: siteRoutes.kits.href, icon: Package },
      { title: "Components", href: siteRoutes.components.href, icon: ListChecks },
      { title: "Browse blocks", href: siteRoutes.blocks.href, icon: Layers },
      { title: "Block integration", href: "/docs/blocks", icon: ListChecks },
      { title: "Examples", href: "/docs/examples", icon: Braces },
    ],
  },
  {
    title: "Project",
    icon: Terminal,
    links: [
      { title: "Import Builder", href: siteRoutes.importer.href, icon: Download },
      { title: "GitHub repository", href: githubUrl, icon: GitPullRequest },
    ],
  },
] as const;

const row = "flex h-[var(--chrome-row-height)] min-w-0 items-center border-b border-border text-sm";
const linkStyle =
  "transition-colors hover:bg-hover-surface hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";

function FooterGroupIcon({ children }: { children: ReactNode }) {
  return (
    <span className="chrome-icon-cell border-e border-border" aria-hidden>
      <span className="icon-box icon-box-ghost">{children}</span>
    </span>
  );
}

export function LandingFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-background">
      <div
        aria-hidden
        className="h-[var(--chrome-row-height)] border-b border-border bg-secondary/20"
      />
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
            className="flex min-w-0 flex-col border-b border-border"
          >
            <p className={cn(row, "shrink-0 bg-secondary/35 font-semibold")}>
              <FooterGroupIcon>
                <group.icon />
              </FooterGroupIcon>
              <span className="min-w-0 truncate px-3">{group.title}</span>
            </p>
            <ul className="relative ms-[var(--chrome-row-height)] flex-1 before:pointer-events-none before:absolute before:inset-y-0 before:-start-px before:w-px before:bg-border">
              {group.links.map((link) => {
                const external = link.href.startsWith("https://");
                const contents = (
                  <>
                    <span className="icon-box icon-box-ghost" aria-hidden>
                      <link.icon />
                    </span>
                    <span className="min-w-0 flex-1 truncate">{link.title}</span>
                    {external && <ArrowUpRight className="size-3 shrink-0" aria-hidden />}
                  </>
                );
                const className = cn(row, linkStyle, "gap-2 px-3 text-muted-foreground");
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
            className={cn(
              linkStyle,
              "flex min-w-0 flex-1 items-center gap-2 border-e border-border px-3 sm:flex-none sm:border-s",
            )}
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
            className={cn(
              linkStyle,
              "flex min-w-0 flex-1 items-center gap-2 border-e border-border px-3 sm:flex-none",
            )}
          >
            <span className="icon-box icon-box-ghost" aria-hidden>
              <Scale />
            </span>
            MIT License <ArrowUpRight aria-hidden className="size-3 shrink-0" />
          </a>
          <HeaderActionCell className="border-e-0 border-border">
            <GitHubNavLink iconOnly />
          </HeaderActionCell>
        </div>
      </div>
      <div
        aria-hidden
        className="h-[var(--chrome-row-height)] border-y border-border bg-secondary/20"
      />
    </footer>
  );
}
