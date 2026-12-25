"use client";

import { cn } from "@packages/ui/lib/utils";
import { BookOpen, ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import type { DocumentationSection } from "../content/index";

export function DocsNavigation({ sections }: { sections: DocumentationSection[] }) {
  const pathname = usePathname();
  const menuRef = useRef<HTMLDetailsElement>(null);
  const links = (
    <div className="space-y-6">
      {sections.map((section) => (
        <section key={section.title}>
          <p className="mb-2 px-3 text-xs font-semibold text-foreground">{section.title}</p>
          <ul className="space-y-0.5">
            {section.links.map((page) => (
              <li key={page.url}>
                <Link
                  href={page.url}
                  aria-current={pathname === page.url ? "page" : undefined}
                  onClick={() => {
                    if (menuRef.current) menuRef.current.open = false;
                  }}
                  className={cn(
                    "block rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
                    pathname === page.url && "bg-primary/10 font-medium text-foreground",
                  )}
                >
                  {page.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
  return (
    <>
      <aside className="hidden border-e border-border lg:block">
        <nav
          aria-label="Documentation navigation"
          className="sticky top-14 max-h-[calc(100dvh-3.5rem)] overflow-y-auto px-3 py-6"
        >
          {links}
        </nav>
      </aside>
      <details ref={menuRef} className="group border-b border-border px-5 py-3 lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-medium [&::-webkit-details-marker]:hidden">
          <span className="inline-flex items-center gap-2">
            <BookOpen className="size-4" aria-hidden /> Documentation menu
          </span>
          <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <nav aria-label="Mobile documentation navigation" className="mt-4 border-t pt-4">
          {links}
        </nav>
      </details>
    </>
  );
}
