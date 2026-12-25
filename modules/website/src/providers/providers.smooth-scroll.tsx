"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const isDocumentation = pathname === "/docs" || pathname.startsWith("/docs/");
    if (
      !isDocumentation &&
      pathname !== "/" &&
      pathname !== "/kits" &&
      !pathname.startsWith("/kits/")
    )
      return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = window.matchMedia("(pointer: fine)");
    let lenis: Lenis | undefined;

    function configure() {
      lenis?.destroy();
      lenis = undefined;
      if (motion.matches || !pointer.matches) return;
      lenis = new Lenis({
        autoRaf: true,
        lerp: 0.11,
        anchors: isDocumentation,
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
      lenis?.destroy();
    };
  }, [pathname]);

  return null;
}
