import type { ReactNode } from "react";

export const navRow = "flex h-10 min-w-0 items-center text-sm lg:h-9 transition-colors";

export const navLink =
  "hover:bg-hover-surface hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const navLabel = "min-w-0 flex-1 truncate px-3";

// Nest related links through indentation rather than a grid of outlined cells.
export const navChildren = "ms-4";

export function GroupIcon({ children }: { children: ReactNode }) {
  return (
    <span className="flex h-full w-9 shrink-0 items-center justify-center" aria-hidden>
      <span className="icon-box icon-box-ghost">{children}</span>
    </span>
  );
}
