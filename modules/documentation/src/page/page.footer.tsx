import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { DocsFooterItem } from "./page.footer-items";

export function DocsPageFooter({
  previous,
  next,
}: {
  previous?: DocsFooterItem;
  next?: DocsFooterItem;
}) {
  if (!previous && !next) return null;
  return (
    <nav aria-label="Adjacent documentation pages" className="mt-8 border-t border-border">
      <div
        aria-hidden
        className="h-[var(--chrome-row-height)] border-b border-border bg-secondary/45"
      />
      <div className="grid divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
        {previous && (
          <Link
            href={previous.url}
            className="flex min-h-[var(--chrome-row-height)] min-w-0 items-stretch bg-secondary/25 transition-colors hover:bg-hover-surface"
          >
            <span className="chrome-icon-cell border-e border-border">
              <ChevronLeft className="size-4" aria-hidden />
            </span>
            <span className="flex min-w-0 flex-1 items-center px-3 text-sm">{previous.name}</span>
          </Link>
        )}
        {!previous && next && <div aria-hidden className="hidden sm:block" />}
        {next && (
          <Link
            href={next.url}
            className="flex min-h-[var(--chrome-row-height)] min-w-0 items-stretch justify-end bg-secondary/25 transition-colors hover:bg-hover-surface"
          >
            <span className="flex min-w-0 flex-1 items-center justify-end px-3 text-end text-sm">
              {next.name}
            </span>
            <span className="chrome-icon-cell border-s border-border">
              <ChevronRight className="size-4" aria-hidden />
            </span>
          </Link>
        )}
      </div>
    </nav>
  );
}
