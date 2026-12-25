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
}: {
  href: string;
  title: string;
  description: string;
  icon: keyof typeof icons;
}) {
  const Icon = icons[icon];
  const external = /^https?:\/\//i.test(href);
  return (
    <Link
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      className="group relative flex min-w-0 flex-col bg-background transition-colors hover:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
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
      <span className="flex-1 px-4 py-3 text-sm leading-relaxed text-muted-foreground">
        {description}
      </span>
    </Link>
  );
}
