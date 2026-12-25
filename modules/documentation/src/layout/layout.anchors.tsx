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

    function schedule() {
      cancel();
      const revision = generation;
      // Next.js restores the native fragment position as a route becomes visible.
      // A rendering frame lets that happen before any conditional correction.
      frame = requestAnimationFrame(() => {
        followup = requestAnimationFrame(() => {
          if (revision !== generation) return;
          measure();
          const target = targetFromHash();
          if (!target) return;
          const top = target.getBoundingClientRect().top;
          if (top < clearance - 1 || top >= window.innerHeight) {
            target.scrollIntoView({ block: "start", behavior: "instant" });
          }
          // A legacy alias has no semantic content. Give its authored heading focus,
          // while preserving the incoming fragment and the browser's history entry.
          const linked = document.getElementById(window.location.hash.slice(1));
          if (
            linked?.getAttribute("data-doc-anchor-target") &&
            linked !== target &&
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
    window.addEventListener("hashchange", schedule);
    window.addEventListener("popstate", schedule);
    window.addEventListener("pageshow", schedule);
    window.addEventListener("resize", measure);
    window.addEventListener("wheel", cancel, { passive: true });
    window.addEventListener("touchstart", cancel, { passive: true });
    window.addEventListener("pointerdown", cancel);
    window.addEventListener("keydown", cancel);
    return () => {
      cancel();
      observer.disconnect();
      root.style.removeProperty(clearanceProperty);
      window.removeEventListener("hashchange", schedule);
      window.removeEventListener("popstate", schedule);
      window.removeEventListener("pageshow", schedule);
      window.removeEventListener("resize", measure);
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchstart", cancel);
      window.removeEventListener("pointerdown", cancel);
      window.removeEventListener("keydown", cancel);
    };
  }, [pathname]);
  return null;
}
