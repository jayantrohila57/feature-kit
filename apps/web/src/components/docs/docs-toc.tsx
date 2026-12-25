import type { ReactNode } from "react";

type TocItem = { title: ReactNode; url: string; depth: number };

export function DocsToc({ toc }: { toc: TocItem[] }) {
  if (toc.length === 0) return null;
  return (
    <aside className="hidden xl:block">
      <nav
        aria-label="On this page"
        className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto border-s px-4 text-sm"
      >
        <p className="mb-3 font-medium">On this page</p>
        <ul className="space-y-2 text-muted-foreground">
          {toc.map((item) => (
            <li key={item.url} style={{ paddingInlineStart: Math.max(0, item.depth - 2) * 12 }}>
              <a href={item.url} className="hover:text-foreground">
                {item.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
