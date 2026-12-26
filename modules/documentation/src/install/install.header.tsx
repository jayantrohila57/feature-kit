"use client";

import { Button } from "@packages/ui/components/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@packages/ui/components/sheet";
import { cn } from "@packages/ui/lib/utils";
import { ChevronDown, ListTree, X } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import type { DocumentationSpace } from "../content/index";
import { DocsLayoutHeader } from "../layout/layout.header";
import { DocsNavigation } from "../navigation/navigation";
import {
  DotGrid,
  navLink,
  navScrollbar,
  navScrollFade,
  navSelected,
  tocListScroll,
} from "../navigation/navigation.cells";

import { DocsRailActions } from "../page/page.toc";

type BuilderStep = { href: string; label: string };

function useBuilderStep(steps: readonly BuilderStep[]) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    function syncHash() {
      const hash = window.location.hash;
      setActive(
        hash.startsWith("#builder-selection-")
          ? steps.findIndex((step) => step.href === "#builder-plugins-heading")
          : Math.max(
              0,
              steps.findIndex((step) => step.href === hash),
            ),
      );
    }
    function syncFocus(event: FocusEvent) {
      if (!(event.target instanceof HTMLElement)) return;
      const region = event.target.closest("section[aria-labelledby]");
      const id = region?.getAttribute("aria-labelledby");
      const index = steps.findIndex((step) => step.href === `#${id}`);
      if (index >= 0) setActive(index);
    }
    function syncScroll() {
      const header = document.querySelector("[data-builder-secondary-header]");
      const mobileToc = document.querySelector("[data-builder-mobile-toc]");
      const clearance =
        Math.max(
          header?.getBoundingClientRect().bottom ?? 96,
          mobileToc?.getBoundingClientRect().bottom ?? 0,
        ) + 24;
      // Near the document end native scrolling cannot always align a heading
      // to the sticky stack. Keep an explicitly chosen, visible heading current.
      const hash = window.location.hash;
      const hashIndex = hash.startsWith("#builder-selection-")
        ? steps.findIndex((step) => step.href === "#builder-plugins-heading")
        : steps.findIndex((step) => step.href === hash);
      const targetStep = steps[hashIndex];
      const target = targetStep ? document.getElementById(targetStep.href.slice(1)) : null;
      const targetTop = target?.getBoundingClientRect().top;
      if (
        targetTop !== undefined &&
        targetTop >= clearance - 28 &&
        targetTop < window.innerHeight
      ) {
        setActive(hashIndex);
        return;
      }
      let index = 0;
      for (const [i, step] of steps.entries()) {
        const heading = document.getElementById(step.href.slice(1));
        if (heading && heading.getBoundingClientRect().top <= clearance) index = i;
      }
      setActive(index);
    }
    syncHash();
    window.addEventListener("hashchange", syncHash);
    window.addEventListener("popstate", syncHash);
    window.addEventListener("scroll", syncScroll, { passive: true });
    document.addEventListener("focusin", syncFocus);
    return () => {
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("popstate", syncHash);
      window.removeEventListener("scroll", syncScroll);
      document.removeEventListener("focusin", syncFocus);
    };
  }, [steps]);
  return active;
}

function BuilderStepLinks({
  steps,
  active,
  onNavigate,
}: {
  steps: readonly BuilderStep[];
  active: number;
  onNavigate?: (href: string) => void;
}) {
  return (
    <nav aria-label="Builder sections" className="min-w-0 shrink-0 border-b border-border pb-2">
      {steps.map(({ href, label }, index) => (
        <a
          key={href}
          href={href}
          onClick={() => onNavigate?.(href)}
          aria-current={active === index ? "location" : undefined}
          className={cn(
            "site-nav-item flex min-h-[var(--nav-item-desktop-height)] min-w-0 items-center gap-2 px-3 py-2 text-sm leading-tight transition-colors text-muted-foreground min-[1440px]:ps-[17px]",
            navLink,
            active === index && navSelected,
          )}
        >
          <span aria-hidden className="shrink-0 font-mono text-xs text-link">
            0{index + 1}
          </span>
          <span className="min-w-0 break-words">{label}</span>
        </a>
      ))}
    </nav>
  );
}

function BuilderMobileToc({ steps, active }: { steps: readonly BuilderStep[]; active: number }) {
  const [open, setOpen] = useState(false);
  const chosen = useRef<string | null>(null);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    function close() {
      if (desktop.matches) setOpen(false);
    }
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);
  return (
    <div
      data-builder-mobile-toc
      className="sticky top-[calc(var(--site-header-height)+var(--docs-bar-height))] z-20 min-w-0 border-b border-border bg-background lg:hidden"
    >
      <Sheet
        open={open}
        onOpenChange={(value) => {
          if (value) chosen.current = null;
          setOpen(value);
        }}
      >
        <SheetTrigger
          render={
            <Button
              variant="ghost"
              aria-label="On this page"
              className="flex h-[var(--docs-bar-height)] w-full rounded-none bg-secondary/35 p-0 text-start hover:bg-hover-surface focus-visible:-outline-offset-2"
            />
          }
        >
          <span className="chrome-icon-cell h-full shrink-0 text-link" aria-hidden>
            <ListTree className="size-4" />
          </span>
          <span className="min-w-0 flex-1 px-3">
            <span className="block truncate text-sm font-medium">On this page</span>
            <span className="block truncate text-xs font-normal text-muted-foreground">
              {steps[active]?.label}
            </span>
          </span>
          <span className="shrink-0 px-1.5 text-xs text-muted-foreground" aria-hidden>
            {steps.length}
          </span>
          <span className="chrome-icon-cell h-full shrink-0 text-muted-foreground" aria-hidden>
            <ChevronDown className="size-4" />
          </span>
        </SheetTrigger>
        <SheetContent
          side="right"
          showCloseButton={false}
          finalFocus={() =>
            chosen.current ? document.getElementById(chosen.current.slice(1)) : true
          }
          className="z-[60] min-w-0 gap-0 bg-background data-[side=right]:h-dvh data-[side=right]:w-full data-[side=right]:sm:max-w-md rtl:data-[side=right]:right-auto rtl:data-[side=right]:left-0"
          data-lenis-prevent
        >
          <SheetHeader className="flex shrink-0 flex-row items-center justify-between gap-3 border-b border-border p-4">
            <div className="min-w-0 space-y-1">
              <SheetTitle className="text-base font-semibold">On this page</SheetTitle>
              <SheetDescription>Jump to any of the {steps.length} steps.</SheetDescription>
            </div>
            <SheetClose
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="icon-lg"
                  className="shrink-0"
                  aria-label="Close table of contents"
                />
              }
            >
              <X aria-hidden />
            </SheetClose>
          </SheetHeader>
          <div
            className={cn(
              "flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain",
              navScrollbar,
              navScrollFade,
            )}
            data-lenis-prevent
          >
            <BuilderStepLinks
              steps={steps}
              active={active}
              onNavigate={(href) => {
                chosen.current = href;
                setOpen(false);
              }}
            />
            <DotGrid />
            <DocsRailActions />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function BuilderLayout({
  spaces,
  steps,
  children,
}: {
  spaces: DocumentationSpace[];
  steps: readonly BuilderStep[];
  children: ReactNode;
}) {
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const active = useBuilderStep(steps);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    function close() {
      setMobileOpen(false);
    }
    function breakpoint() {
      if (desktop.matches) close();
    }
    desktop.addEventListener("change", breakpoint);
    window.addEventListener("popstate", close);
    return () => {
      desktop.removeEventListener("change", breakpoint);
      window.removeEventListener("popstate", close);
    };
  }, []);
  return (
    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
      <div
        data-docs-layout
        className={cn(
          "grid w-full min-w-0 flex-1",
          desktopOpen && "lg:grid-cols-[var(--docs-sidebar-width)_minmax(0,1fr)]",
        )}
      >
        <DocsNavigation
          spaces={spaces}
          desktopOpen={desktopOpen}
          onNavigate={() => setMobileOpen(false)}
        />
        <main id="main-content" tabIndex={-1} className="flex min-w-0 flex-col">
          <div
            data-builder-secondary-header
            className="sticky top-[var(--site-header-height)] z-30 min-w-0"
          >
            <DocsLayoutHeader
              spaces={spaces}
              desktopOpen={desktopOpen}
              onDesktopOpenChange={setDesktopOpen}
            />
          </div>
          <BuilderMobileToc steps={steps} active={active} />
          <div className="grid min-w-0 flex-1 lg:grid-cols-[minmax(0,1fr)_var(--docs-toc-width)]">
            <div className="min-w-0">{children}</div>
            <aside className="relative hidden min-w-0 self-stretch border-s border-border bg-secondary/40 lg:block">
              <div
                className={cn(
                  "sticky top-[calc(var(--site-header-height)+var(--docs-bar-height)-1px)] -mt-px flex h-full max-h-[calc(100dvh-var(--site-header-height)-var(--docs-bar-height)+1px)] min-h-0 flex-col overflow-y-auto overscroll-contain overscroll-y-auto! border-t border-border bg-background text-sm",
                  navScrollbar,
                  navScrollFade,
                )}
                data-docs-toc-rail
                data-lenis-prevent
              >
                <div className="flex min-h-9 shrink-0 items-center bg-secondary/35 pt-3 pb-2 text-sm">
                  <span className="min-w-0 flex-1 truncate px-3 font-medium text-foreground min-[1440px]:ps-[17px]">
                    On this page
                  </span>
                  <span className="me-3 px-1.5 text-[10px] tabular-nums text-muted-foreground">
                    {steps.length}
                  </span>
                </div>
                <div
                  data-docs-toc-list-scroll
                  className={cn(tocListScroll, navScrollbar, navScrollFade)}
                >
                  <BuilderStepLinks steps={steps} active={active} />
                </div>
                <DotGrid />
                <DocsRailActions />
              </div>
            </aside>
          </div>
        </main>
      </div>
    </Sheet>
  );
}
