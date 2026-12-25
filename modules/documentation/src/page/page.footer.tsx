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
    <nav
      aria-label="Adjacent documentation pages"
      className="mt-12 grid gap-3 border-t pt-5 sm:grid-cols-2"
    >
      {previous && (
        <Link
          href={previous.url}
          className="flex items-center gap-2 rounded-lg border bg-secondary/65 p-3 transition-colors hover:bg-hover-surface"
        >
          <ChevronLeft className="size-4" aria-hidden />
          <span>{previous.name}</span>
        </Link>
      )}
      {next && (
        <Link
          href={next.url}
          className="flex items-center justify-end gap-2 rounded-lg border bg-secondary/65 p-3 transition-colors hover:bg-hover-surface"
        >
          <span>{next.name}</span>
          <ChevronRight className="size-4" aria-hidden />
        </Link>
      )}
    </nav>
  );
}
