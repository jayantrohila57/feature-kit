"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const isDocumentation =
      pathname === "/docs" ||
      pathname.startsWith("/docs/") ||
      pathname === "/components" ||
      pathname.startsWith("/components/");
    const isBuilder = pathname === "/import";
    if (
      !isDocumentation &&
      !isBuilder &&
      pathname !== "/" &&
      pathname !== "/kits" &&
      !pathname.startsWith("/kits/")
    )
      return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = window.matchMedia("(pointer: fine)");
    let lenis: Lenis | undefined;

    // Keep native fragment history/focus and animate only explicit same-page
    // anchor activation. Lenis does not intercept these links; the browser
    // owns their measured CSS scroll-padding and cancellation.
    const root = document.documentElement;
    let anchorTimer = 0;
    let activatedHash = "";
    function clearAnchorAnimation() {
      window.clearTimeout(anchorTimer);
      root.removeAttribute("data-native-anchor-scroll");
      activatedHash = "";
    }
    function animateAnchor(event: MouseEvent) {
      if (
        motion.matches ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.shiftKey ||
        !(event.target instanceof Element)
      )
        return;
      const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
      const hash = link?.getAttribute("href");
      if (!hash || hash === "#" || link?.target === "_blank") return;
      try {
        if (!document.getElementById(decodeURIComponent(hash.slice(1)))) return;
      } catch {
        return;
      }
      clearAnchorAnimation();
      activatedHash = hash;
      root.setAttribute("data-native-anchor-scroll", "");
      anchorTimer = window.setTimeout(clearAnchorAnimation, 1400);
    }
    function clearOnHistory() {
      if (window.location.hash !== activatedHash) clearAnchorAnimation();
    }
    if (isDocumentation || isBuilder || pathname.startsWith("/kits/")) {
      document.addEventListener("click", animateAnchor, true);
      window.addEventListener("popstate", clearOnHistory);
    }

    function configure() {
      lenis?.destroy();
      lenis = undefined;
      if (motion.matches || !pointer.matches) return;
      lenis = new Lenis({
        autoRaf: true,
        lerp: 0.11,
        // Documentation and Builder use native fragment focus/scroll and CSS offsets.
        anchors: false,
        stopInertiaOnNavigate: true,
        allowNestedScroll: true,
        prevent: (element) =>
          element.matches(
            "[role=dialog], [role=listbox], [role=menu], [data-lenis-prevent], [data-slot=drawer-popup], [data-slot=command-list]",
          ),
      });
    }

    configure();
    motion.addEventListener("change", configure);
    pointer.addEventListener("change", configure);
    return () => {
      motion.removeEventListener("change", configure);
      pointer.removeEventListener("change", configure);
      document.removeEventListener("click", animateAnchor, true);
      window.removeEventListener("popstate", clearOnHistory);
      clearAnchorAnimation();
      lenis?.destroy();
    };
  }, [pathname]);

  return null;
}
