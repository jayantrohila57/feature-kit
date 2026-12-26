import { layeredSurfaceFrame, layeredSurfaceInner } from "@packages/ui/lib/layered-surface";
import { cn } from "@packages/ui/lib/utils";
import type { ComponentProps } from "react";

/** Site-only layered reading surface. The inner content keeps the shared frame and shadow. */
/** Equal logical surrounding spacing for a collection within a bounded site panel. */
export const layeredSurfaceInset = "m-[var(--site-gutter)]";

/** Compact separation for a genuine action row inside a reading collection. */
export const layeredSurfaceActions = "mt-3";

/** Neutral panel header and content tones. Semantic callouts opt out. */
export const layeredSurfaceHeader = "bg-[var(--site-panel-header)]";
export const layeredSurfaceHeaderBoundary = "border-b border-border";
export const layeredSurfaceBody = "bg-[var(--site-panel-body)]";

export { layeredSurfaceInner };

export function LayeredSurface({ className, ...props }: ComponentProps<"div">) {
  return (
    <div {...props} data-layered-surface className={cn("my-5", layeredSurfaceFrame, className)} />
  );
}

/** Shared bordered header switcher skin for both true tabs and toggle groups. */
export const siteSwitcherGroup =
  "h-auto group-data-horizontal/tabs:h-auto shrink-0 gap-0 rounded-md border border-border bg-background p-0";
export const siteSwitcherItem =
  "h-8 min-w-8 shrink-0 rounded-none border-0 text-muted-foreground first:rounded-s-md last:rounded-e-md hover:text-foreground aria-selected:bg-primary/10 aria-selected:text-link aria-pressed:bg-primary/10 aria-pressed:text-link dark:aria-selected:bg-primary/15 dark:aria-pressed:bg-primary/15 dark:data-active:bg-primary/15 dark:data-active:text-link focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid!";
