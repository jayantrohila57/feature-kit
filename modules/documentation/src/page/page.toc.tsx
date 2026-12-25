import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

type TocItem = { title: ReactNode; url: string; depth: number };

export function DocsToc({ toc, mobile = false }: { toc: TocItem[]; mobile?: boolean }) {
  if (toc.length === 0) return null;
  const links = (
    <ul className="space-y-2 text-muted-foreground">
      {toc.map((item) => (
        <li key={item.url} style={{ paddingInlineStart: Math.max(0, item.depth - 2) * 12 }}>
          <a
            href={item.url}
            className="transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            {item.title}
          </a>
        </li>
      ))}
    </ul>
  );
  if (mobile) {
    return (
      <details className="group mt-5 rounded-md border px-4 py-3 xl:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium [&::-webkit-details-marker]:hidden">
          On this page{" "}
          <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180" />
        </summary>
        <nav aria-label="Mobile table of contents" className="mt-3 text-sm">
          {links}
        </nav>
      </details>
    );
  }
  return (
    <aside className="hidden xl:block">
      <nav
        aria-label="On this page"
        className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto border-s px-4 text-sm"
      >
        <p className="mb-3 font-medium">On this page</p>
        {links}
      </nav>
    </aside>
  );
}
