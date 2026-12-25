"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const bars = "[data-site-sticky-header], [data-docs-sticky-bar], [data-mobile-toc]";
const clearanceProperty = "--docs-anchor-clearance";
const headingGap = 12;

/** Native fragment navigation owns the URL/history. Measure one scroll-padding
 * offset and only correct a target obscured during route hydration or restoration. */
export function DocsAnchorClearance() {
  const pathname = usePathname();
  useEffect(() => {
    if (!pathname.startsWith("/docs") && !pathname.startsWith("/kits")) return;
    const root = document.documentElement;
    let frame = 0;
    let followup = 0;
    let generation = 0;
    let clearance = 0;
    let restoring = false;
    const measure = () => {
      clearance = Array.from(document.querySelectorAll<HTMLElement>(bars)).reduce((total, item) => {
        const height = item.getBoundingClientRect().height;
        return total + Math.max(height, 0);
      }, headingGap);
      root.style.setProperty(clearanceProperty, `${clearance}px`);
    };
    const observer = new ResizeObserver(measure);
    for (const bar of document.querySelectorAll(bars)) observer.observe(bar);
    measure();

    function targetFromHash() {
      if (!window.location.hash) return null;
      let id = window.location.hash.slice(1);
      try {
        id = decodeURIComponent(id);
      } catch {
        return null;
      }
      const target = document.getElementById(id);
      if (!target) return null;
      const alias = target.getAttribute("data-doc-anchor-target");
      return alias ? document.getElementById(alias) : target;
    }

    function cancel() {
      generation++;
      cancelAnimationFrame(frame);
      cancelAnimationFrame(followup);
    }

    function schedule(event?: Event) {
      if (event?.type === "popstate" || (event instanceof PageTransitionEvent && event.persisted)) {
        restoring = true;
      }
      cancel();
      const revision = generation;
      // Next.js restores the native fragment position as a route becomes visible.
      // A rendering frame lets that happen before any conditional correction.
      frame = requestAnimationFrame(() => {
        followup = requestAnimationFrame(() => {
          if (revision !== generation) return;
          measure();
          const target = targetFromHash();
          if (!target) {
            restoring = false;
            return;
          }
          const top = target.getBoundingClientRect().top;
          // On Back/Forward, native history may restore the reader far from a
          // fragment after they deliberately scrolled. Correct only near the
          // sticky stack, not that intentionally restored reading position.
          const obscured = top >= -clearance && top < clearance - 1;
          if (obscured || (!restoring && (top < clearance - 1 || top >= window.innerHeight))) {
            target.scrollIntoView({ block: "start", behavior: "instant" });
          }
          const returningToHeading =
            restoring &&
            document.activeElement?.matches("h2[id], h3[id], h4[id]") &&
            top >= -clearance &&
            top < window.innerHeight;
          restoring = false;
          // A legacy alias has no semantic content. Give its authored heading focus,
          // while preserving the incoming fragment and the browser's history entry.
          const linked = document.getElementById(window.location.hash.slice(1));
          if (
            (returningToHeading ||
              (linked?.getAttribute("data-doc-anchor-target") && linked !== target)) &&
            document.activeElement !== target
          ) {
            target.focus({ preventScroll: true });
          }
        });
      });
    }

    schedule();
    // Font metrics can shift earlier paragraphs on a direct visit. Do not chase
    // the anchor again if the reader has already interacted with this page.
    const initialGeneration = generation;
    void document.fonts.ready.then(() => {
      if (generation === initialGeneration && window.location.hash) schedule();
    });
    function cancelForInteraction() {
      restoring = false;
      cancel();
    }
    window.addEventListener("hashchange", schedule);
    window.addEventListener("popstate", schedule);
    window.addEventListener("pageshow", schedule);
    window.addEventListener("resize", measure);
    window.addEventListener("wheel", cancelForInteraction, { passive: true });
    window.addEventListener("touchstart", cancelForInteraction, { passive: true });
    window.addEventListener("pointerdown", cancelForInteraction);
    window.addEventListener("keydown", cancelForInteraction);
    return () => {
      cancel();
      observer.disconnect();
      root.style.removeProperty(clearanceProperty);
      window.removeEventListener("hashchange", schedule);
      window.removeEventListener("popstate", schedule);
      window.removeEventListener("pageshow", schedule);
      window.removeEventListener("resize", measure);
      window.removeEventListener("wheel", cancelForInteraction);
      window.removeEventListener("touchstart", cancelForInteraction);
      window.removeEventListener("pointerdown", cancelForInteraction);
      window.removeEventListener("keydown", cancelForInteraction);
    };
  }, [pathname]);
  return null;
}
