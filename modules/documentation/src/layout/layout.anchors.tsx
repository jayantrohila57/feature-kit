"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const bars = "[data-site-sticky-header], [data-docs-sticky-bar], [data-mobile-toc]";
const clearanceProperty = "--docs-anchor-clearance";
const headingGap = 12;

/** Native scrolling owns fragment navigation and history restoration. The sticky
 * stack supplies a single measured CSS scroll-padding offset. Legacy aliases
 * focus the visible authored heading without issuing a second scroll. */
export function DocsAnchorClearance() {
  const pathname = usePathname();
  useEffect(() => {
    if (!pathname.startsWith("/docs") && !pathname.startsWith("/kits")) return;
    const root = document.documentElement;
    let frame = 0;
    const measure = () => {
      const clearance = Array.from(document.querySelectorAll<HTMLElement>(bars)).reduce(
        (total, item) => total + Math.max(item.getBoundingClientRect().height, 0),
        headingGap,
      );
      root.style.setProperty(clearanceProperty, `${clearance}px`);
    };
    const observer = new ResizeObserver(measure);
    for (const bar of document.querySelectorAll(bars)) observer.observe(bar);
    measure();

    function focusAlias() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (window.location.pathname !== pathname) return;
        let id: string;
        try {
          id = decodeURIComponent(window.location.hash.slice(1));
        } catch {
          return;
        }
        const alias = document.getElementById(id)?.getAttribute("data-doc-anchor-target");
        if (!alias) return;
        const heading = document.getElementById(alias);
        const top = heading?.getBoundingClientRect().top;
        if (heading && top !== undefined && top >= 0 && top < window.innerHeight)
          heading.focus({ preventScroll: true });
      });
    }

    focusAlias();
    window.addEventListener("hashchange", focusAlias);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      root.style.removeProperty(clearanceProperty);
      window.removeEventListener("hashchange", focusAlias);
      window.removeEventListener("resize", measure);
    };
  }, [pathname]);
  return null;
}
