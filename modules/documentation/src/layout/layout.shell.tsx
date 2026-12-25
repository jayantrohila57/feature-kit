"use client";

import { Sheet } from "@packages/ui/components/sheet";
import { cn } from "@packages/ui/lib/utils";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import type { DocumentationSpace } from "../content/index";
import { DocsLocalizationControls } from "../localization/docs-localization";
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
          "grid w-full min-w-0 flex-1",
          desktopOpen ? "lg:grid-cols-[var(--docs-sidebar-width)_minmax(0,1fr)]" : "grid-cols-1",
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
          <div className="min-w-0 border-b border-border px-3 py-1.5">
            <DocsLocalizationControls />
          </div>
          <div className="flex min-w-0 flex-1 flex-col px-[var(--site-gutter)]">{children}</div>
        </main>
      </div>
    </Sheet>
  );
}
