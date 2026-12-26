/** Shared site frame. Opt-in popups and site content cards use these exact layers. */
export const layeredSurfaceFrame = "min-w-0 rounded-lg border border-border bg-background p-[3px]";
export const layeredSurfaceInner =
  "min-w-0 overflow-hidden rounded-md border border-border bg-background shadow-xs";

/** Only the content scrolls/fades; the two borders always remain intact. */
export const layeredPopupFrame = `${layeredSurfaceFrame} flex min-h-0 flex-col gap-0 overflow-hidden shadow-none ring-0`;
export const layeredPopupInner = `${layeredSurfaceInner} flex min-h-0 flex-col`;
export const layeredPopupScroll =
  "min-h-0 min-w-0 overflow-y-auto overflow-x-hidden scroll-fade-y scroll-fade-3 focus-within:scroll-fade-none forced-colors:scroll-fade-none";
