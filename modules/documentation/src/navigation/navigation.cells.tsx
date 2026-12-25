import type { ReactNode } from "react";

export const navRow =
  "flex h-[var(--chrome-row-height)] min-w-0 items-center border-b border-border text-sm transition-colors";

export const navLink =
  "hover:bg-hover-surface hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const navLabel = "min-w-0 flex-1 truncate px-3";

// Continue the group icon cell divider through its child rows.
export const navChildren =
  "relative ms-[var(--chrome-row-height)] before:pointer-events-none before:absolute before:inset-y-0 before:-start-px before:w-px before:bg-border after:pointer-events-none after:absolute after:bottom-0 after:-start-[var(--chrome-row-height)] after:h-px after:w-[var(--chrome-row-height)] after:bg-border";

export function GroupIcon({ children }: { children: ReactNode }) {
  return (
    <span
      className="flex h-full w-[var(--chrome-row-height)] shrink-0 items-center justify-center border-e border-border"
      aria-hidden
    >
      <span className="icon-box icon-box-ghost">{children}</span>
    </span>
  );
}
