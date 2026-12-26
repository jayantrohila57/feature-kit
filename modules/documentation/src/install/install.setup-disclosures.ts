"use client";

import { useEffect } from "react";

const anchors = new Set(["#single-application", "#monorepo"]);

/** An installation setup link targets the existing authored heading. Open its
 * associated native disclosure without replacing hash navigation or focus. */
export function useSetupDisclosureHash(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;

    function reveal(hash: string) {
      if (!anchors.has(hash)) return;
      const detail = Array.from(
        document.querySelectorAll<HTMLDetailsElement>("details[data-docs-setup-anchor]"),
      ).find((item) => `#${item.getAttribute("data-docs-setup-anchor")}` === hash);
      if (detail) detail.open = true;
    }

    function revealCurrent() {
      reveal(window.location.hash);
    }

    function revealLinked(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        !(event.target instanceof Element)
      ) {
        return;
      }
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link || (link.target && link.target !== "_self")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin === location.origin && url.pathname === location.pathname) reveal(url.hash);
    }

    revealCurrent();
    window.addEventListener("hashchange", revealCurrent);
    document.addEventListener("click", revealLinked);
    return () => {
      window.removeEventListener("hashchange", revealCurrent);
      document.removeEventListener("click", revealLinked);
    };
  }, [enabled]);
}
