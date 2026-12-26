import { DotGrid as SharedDotGrid } from "@modules/website/catalog";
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

// Every clickable row retains its meaningful glyph in the aligned column.
// Non-interactive section captions remain text-only.
export const navLeafIcon = `${navIconColumn} [&>svg]:size-3.5`;

// Native scrolling remains operable by pointer/keyboard; the rail is simply
// narrower, with a contrasting thumb and the forced-colors system fallback.
export const navScrollbar =
  "[scrollbar-width:thin] [scrollbar-color:var(--muted-foreground)_transparent] forced-colors:[scrollbar-color:auto]";

// The installed shadcn utility uses a scroll-driven mask, not an overlapping
// gradient element. Unsupported engines keep ordinary unmasked native scroll;
// keyboard focus and forced-colors always show the full visible foreground.
export const navScrollFade =
  "supports-[animation-timeline:scroll()]:scroll-fade-y scroll-fade-3 [--scroll-fade-reveal:32px] has-[:focus-visible]:scroll-fade-none forced-colors:scroll-fade-none";

// Action cards stay outside the list's scrollport. At short effective heights
// its minimum usable area forces the outer rail to scroll instead of clipping
// those actions or collapsing all headings to a zero-height viewport.
export const tocListScroll =
  "min-h-24 shrink overflow-y-auto overscroll-y-auto scroll-py-3 [@media(max-height:720px)]:min-h-0 [@media(max-height:720px)]:shrink-0 [@media(max-height:720px)]:overflow-visible [@media(max-height:720px)]:scroll-fade-none";

export function GroupIcon({ children }: { children: ReactNode }) {
  return (
    <span className={navIconColumn} aria-hidden>
      <span className="icon-box icon-box-ghost">{children}</span>
    </span>
  );
}

// The decorative grid owns only the remainder after real navigation. It never
// adds scroll height or sits behind a link, and is ignored by assistive tech.
export function DotGrid({ className }: { className?: string }) {
  return <SharedDotGrid data-nav-empty-fill className={className} />;
}
