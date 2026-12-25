import { RegistryIllustration } from "@modules/website/catalog";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CodeXml,
  Download,
  History,
  PackagePlus,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

const icons = {
  installation: Download,
  import: PackagePlus,
  contributing: CodeXml,
  changelog: History,
  kit: BookOpen,
  source: CodeXml,
  component: PackagePlus,
} as const;

export function DocsLinkCards({ children }: { children: ReactNode }) {
  return (
    <div
      data-slot="docs-link-cards"
      className="my-5 grid min-w-0 gap-px border-y border-border bg-border sm:grid-cols-2"
    >
      {children}
    </div>
  );
}

export function DocsLinkCard({
  href,
  title,
  description,
  icon,
  illustration,
  meta,
}: {
  href: string;
  title: string;
  description: string;
  icon: keyof typeof icons;
  illustration?: string;
  meta?: string;
}) {
  const Icon = icons[icon];
  const external = /^https?:\/\//i.test(href);
  return (
    <Link
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      className="group relative flex min-w-0 cursor-pointer flex-col bg-background transition-colors hover:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <span className="flex min-h-[var(--chrome-row-height)] items-stretch border-b border-border bg-secondary/20">
        <span className="chrome-icon-cell border-e border-border text-link">
          <Icon className="size-5" strokeWidth={1.5} aria-hidden />
        </span>
        <span className="flex min-w-0 flex-1 items-center px-3 text-sm font-semibold text-foreground group-hover:text-link">
          {title}
        </span>
        <span className="chrome-icon-cell border-s border-border text-muted-foreground group-hover:text-link">
          {external ? (
            <ArrowUpRight className="size-4" aria-hidden />
          ) : (
            <ArrowRight className="size-4" aria-hidden />
          )}
        </span>
      </span>
      {illustration ? (
        <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_6rem] sm:grid-cols-[minmax(0,1fr)_7.5rem]">
          <span className="flex min-w-0 flex-col gap-2 px-3 py-3">
            {meta && (
              <span className="break-words font-mono text-[11px] font-medium text-link">
                {meta}
              </span>
            )}
            <span className="text-xs leading-relaxed text-muted-foreground">{description}</span>
          </span>
          <div className="grid min-w-0 border-s border-border">
            <RegistryIllustration name={illustration} />
          </div>
        </div>
      ) : (
        <span className="flex-1 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
          {description}
        </span>
      )}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </Link>
  );
}
