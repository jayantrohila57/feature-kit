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
  return <div className="my-5 grid min-w-0 gap-3 sm:grid-cols-2">{children}</div>;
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
      className="group relative flex min-w-0 flex-col gap-3 rounded-lg border bg-background p-4 transition-colors hover:border-primary/40 hover:bg-hover-surface focus-visible:outline-2 focus-visible:outline-ring"
    >
      <span className="flex items-start justify-between">
        <span className="icon-box relative [--icon-box-size:2.5rem] [--icon-glyph-size:1.125rem] border-link/20 bg-link/5 text-link">
          <span aria-hidden className="absolute inset-[3px] rounded-md border border-link/10" />
          <Icon className="size-5" strokeWidth={1.5} aria-hidden />
        </span>
        {external ? (
          <ArrowUpRight
            className="size-4 text-muted-foreground transition-colors group-hover:text-link"
            aria-hidden
          />
        ) : (
          <ArrowRight
            className="size-4 text-muted-foreground transition-colors group-hover:text-link"
            aria-hidden
          />
        )}
      </span>
      <span className="space-y-1">
        <span className="block text-sm font-semibold text-foreground group-hover:text-link">
          {title}
        </span>
        <span className="block text-xs leading-relaxed text-muted-foreground">{description}</span>
      </span>
    </Link>
  );
}
