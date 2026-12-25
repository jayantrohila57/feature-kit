"use client";

import { Sheet } from "@packages/ui/components/sheet";
import { cn } from "@packages/ui/lib/utils";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import type { DocumentationSpace } from "../content/index";
import { DocsNavigation } from "../navigation/index";
import { DocsLayoutHeader } from "./layout.header";

export function DocsLayoutShell({
  spaces,
  children,
}: {
  spaces: DocumentationSpace[];
  children: ReactNode;
}) {
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    function close() {
      setMobileOpen(false);
    }
    function handleBreakpoint() {
      if (desktop.matches) close();
    }
    desktop.addEventListener("change", handleBreakpoint);
    window.addEventListener("popstate", close);
    return () => {
      desktop.removeEventListener("change", handleBreakpoint);
      window.removeEventListener("popstate", close);
    };
  }, []);
  return (
    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
      <div
        data-docs-layout
        className={cn(
          "site-container grid min-w-0 flex-1 [--site-max-width:100rem]",
          desktopOpen
            ? "lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-6 2xl:grid-cols-[15rem_minmax(0,1fr)] [--docs-header-start:1.5rem]"
            : "grid-cols-1 [--docs-header-start:var(--site-gutter)]",
        )}
      >
        <DocsNavigation
          spaces={spaces}
          desktopOpen={desktopOpen}
          onNavigate={() => setMobileOpen(false)}
        />
        <main id="main-content" className="flex min-w-0 flex-col">
          <DocsLayoutHeader
            spaces={spaces}
            desktopOpen={desktopOpen}
            onDesktopOpenChange={setDesktopOpen}
          />
          {children}
        </main>
      </div>
    </Sheet>
  );
}
