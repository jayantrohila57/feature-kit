"use client";

import { Sheet } from "@packages/ui/components/sheet";
import { cn } from "@packages/ui/lib/utils";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import type { DocumentationSpace } from "../content/index";
import { DocsNavigation } from "../navigation/index";
import { DocsAnchorClearance } from "./layout.anchors";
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
      <DocsAnchorClearance />
      <div
        data-docs-layout
        className={cn(
          "grid w-full min-w-0 flex-1",
          desktopOpen ? "lg:grid-cols-[var(--docs-sidebar-width)_minmax(0,1fr)]" : "grid-cols-1",
        )}
      >
        <DocsNavigation
          spaces={spaces}
          desktopOpen={desktopOpen}
          onNavigate={() => setMobileOpen(false)}
        />
        <main id="main-content" tabIndex={-1} className="flex min-w-0 flex-col">
          <DocsLayoutHeader
            spaces={spaces}
            desktopOpen={desktopOpen}
            onDesktopOpenChange={setDesktopOpen}
          />
          <div className="flex min-w-0 flex-1 flex-col px-[var(--site-gutter)]">{children}</div>
        </main>
      </div>
      <div
        aria-hidden
        data-docs-footer-gap
        className="h-[var(--site-header-height)] shrink-0 border-t border-border bg-secondary/30"
      />
    </Sheet>
  );
}
