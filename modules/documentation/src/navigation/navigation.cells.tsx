import type { ReactNode } from "react";

export const navRow =
  "flex h-[var(--nav-item-touch-height)] min-w-0 items-center text-sm transition-colors lg:h-[var(--nav-item-desktop-height)]";

export const navLink =
  "hover:bg-hover-surface hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";

// Also applies inside portal-mounted navigation sheets, where desktop layout
// selectors do not reach. The active marker remains distinguishable without
// a filled row or reliance on text color alone.
export const navSelected =
  "relative font-semibold text-link hover:text-link before:pointer-events-none before:absolute before:inset-y-1.5 before:start-0 before:w-0.5 before:rounded-full before:bg-current before:content-['']";

export const navLabel = "min-w-0 flex-1 truncate ps-[var(--nav-item-inline)]";

// Nest related links through indentation rather than a grid of outlined cells.
export const navChildren = "ms-3";

// Match the header-logo square on the sidebar's leading edge; true nested
// children offset this same column rather than changing the icon alignment.
export const navIconColumn =
  "flex h-full w-[var(--chrome-row-height)] shrink-0 items-center justify-center";

// Keep the shared alignment column but do not repeat the generic glyph on every
// sibling. Only leaf icons use this rule; owners and disclosure headings keep
// their icon, and meaningful distinct leaf glyphs remain visible.
export const navLeafIcon = `${navIconColumn} [&>svg]:size-3.5 [&:has(svg.lucide-text-cursor-input)]:invisible [&:has(svg.lucide-blocks)]:invisible [&:has(svg.lucide-file-text)]:invisible`;

// Native scrolling remains operable by pointer/keyboard; the rail is simply
// narrower, with a contrasting thumb and the forced-colors system fallback.
export const navScrollbar =
  "[scrollbar-width:thin] [scrollbar-color:var(--muted-foreground)_transparent] forced-colors:[scrollbar-color:auto]";

export function GroupIcon({ children }: { children: ReactNode }) {
  return (
    <span className={navIconColumn} aria-hidden>
      <span className="icon-box icon-box-ghost">{children}</span>
    </span>
  );
}

// The decorative grid owns only the remainder after real navigation. It never
// adds scroll height or sits behind a link, and is ignored by assistive tech.
export function SidebarRemainder() {
  return (
    <div
      data-nav-empty-fill
      aria-hidden="true"
      className="plotter-grid pointer-events-none min-h-0 flex-1 opacity-40 forced-colors:hidden"
    />
  );
}
