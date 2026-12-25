"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/packages/ui/lib/utils";

export type DocsNavigationItem = { title: string; url: string };

export function DocsNavigation({ pages }: { pages: DocsNavigationItem[] }) {
  const pathname = usePathname();
  const links = (
    <ul className="space-y-0.5">
      {pages.map((page) => (
        <li key={page.url}>
          <Link
            href={page.url}
            aria-current={pathname === page.url ? "page" : undefined}
            className={cn(
              "block rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground",
              pathname === page.url && "bg-primary/10 font-medium text-foreground",
            )}
          >
            {page.title}
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <>
      <aside className="hidden border-e border-border lg:block">
        <nav
          aria-label="Documentation navigation"
          className="sticky top-14 max-h-[calc(100dvh-3.5rem)] overflow-y-auto px-4 py-6"
        >
          <p className="mb-3 px-3 text-xs font-semibold text-muted-foreground">Documentation</p>
          {links}
        </nav>
      </aside>
      <details className="border-b border-border px-5 py-3 lg:hidden">
        <summary className="cursor-pointer text-sm font-medium">Documentation menu</summary>
        <nav aria-label="Mobile documentation navigation" className="mt-3">
          {links}
        </nav>
      </details>
    </>
  );
}
