"use client";

import { GitHubIcon, githubUrl, sponsorUrl } from "@modules/website/navigation";
import {
  AnchorProvider,
  ScrollProvider,
  type TableOfContents,
  TOCItem,
  type TOCItemType,
  useActiveAnchor,
} from "@packages/fumadocs/toc";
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
import { ArrowUpRight, ChevronDown, GitPullRequest, Heart, ListTree, Star, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useEffectEvent, useRef, useState } from "react";

import {
  DotGrid,
  navChildren,
  navLink,
  navScrollbar,
  navScrollFade,
  navSelected,
  tocListScroll,
} from "../navigation/navigation.cells";

type TocNode = TOCItemType & { children: TocNode[] };

function getHeadingTree(toc: TableOfContents): TocNode[] {
  const roots: TocNode[] = [];
  const parents: TocNode[] = [];
  for (const heading of toc) {
    const node: TocNode = { ...heading, children: [] };
    while (parents.length && (parents.at(-1)?.depth ?? 0) >= node.depth) parents.pop();
    const parent = parents.at(-1);
    if (parent) parent.children.push(node);
    else roots.push(node);
    parents.push(node);
  }
  return roots;
}

function containsAnchor(node: TocNode, anchor: string | undefined): boolean {
  return node.url === `#${anchor}` || node.children.some((child) => containsAnchor(child, anchor));
}

export function DocsTocProvider({ toc, children }: { toc: TableOfContents; children: ReactNode }) {
  return (
    <AnchorProvider toc={toc} single>
      <DocsActiveHash toc={toc} />
      {children}
    </AnchorProvider>
  );
}

/** Scrollspy may update when observing a restored heading, resizing or opening a
 * preview. Only a real document scroll may change the URL; explicit navigation
 * keeps its native history entry (including older alias fragments). */
let handledInitialDocument = false;

function DocsActiveHash({ toc }: { toc: TableOfContents }) {
  const pathname = usePathname();
  const activeAnchor = useActiveAnchor();
  const syncActive = useEffectEvent((authored: Set<string>) => {
    if (!activeAnchor || !authored.has(activeAnchor)) return;
    const target = document.getElementById(activeAnchor);
    if (!target?.closest(".mdx-content") || !/^H[2-6]$/.test(target.tagName)) return;
    const url = new URL(window.location.href);
    if (url.pathname !== pathname) return;
    url.hash = activeAnchor;
    if (url.hash !== window.location.hash) {
      window.history.replaceState(window.history.state, "", url);
    }
  });

  useEffect(() => {
    const authored = new Set(toc.map(({ url }) => url.slice(1)));
    if (authored.size === 0) return;
    let intentUntil = 0;
    let timer = 0;
    let restoreFrame = 0;
    let restoreHeading = "";
    let lastPosition = window.scrollY;
    const root = document.documentElement;
    function suspended() {
      return (
        root.hasAttribute("data-native-anchor-scroll") ||
        new URL(window.location.href).searchParams.has("preview") ||
        !!document.querySelector(
          '[data-preview-expanded-panel], [role="dialog"]:not([data-closed]):not([data-state="closed"])',
        )
      );
    }
    function cancel() {
      intentUntil = 0;
      window.clearTimeout(timer);
      cancelAnimationFrame(restoreFrame);
      restoreHeading = "";
    }
    function markIntent() {
      if (suspended()) return;
      cancelAnimationFrame(restoreFrame);
      restoreHeading = "";
      intentUntil = performance.now() + 1800;
    }
    function onScroll() {
      const currentPosition = window.scrollY;
      if (currentPosition === lastPosition) return;
      lastPosition = currentPosition;
      if (suspended()) {
        cancel();
        return;
      }
      if (performance.now() > intentUntil) return;
      // Preserve intent through native/Lenis inertia and rapid scroll bursts.
      intentUntil = performance.now() + 1800;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (!suspended() && performance.now() <= intentUntil) syncActive(authored);
      }, 120);
    }
    function onKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.metaKey) return;
      if (
        !["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " ", "Tab"].includes(
          event.key,
        )
      )
        return;
      if (
        event.key !== "Tab" &&
        event.target instanceof Element &&
        event.target.closest(
          'input, textarea, select, button, [contenteditable], [role="slider"], [role="listbox"]',
        )
      )
        return;
      markIntent();
    }
    function onPointer(event: PointerEvent) {
      // The browser's own vertical scrollbar (where pointer events are exposed).
      if (event.target === root || event.target === document.body) markIntent();
    }
    function onAnchor(event: MouseEvent) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)
        return;
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link || link.target === "_blank") return;
      const url = new URL(link.href, window.location.href);
      if (url.origin === location.origin && url.pathname === pathname && url.hash) cancel();
    }
    // Reloading a passive replaceState fragment normally restores the old
    // pixel offset, not the saved section. Align only the initial document's
    // canonical fragment after browser load; back/forward and legacy aliases
    // remain native. User input supersedes this delayed alignment.
    function restoreReload() {
      restoreFrame = requestAnimationFrame(() => {
        handledInitialDocument = true;
        if (!restoreHeading || suspended() || location.pathname !== pathname) return;
        const target = document.getElementById(restoreHeading);
        if (target?.closest(".mdx-content")) {
          target.scrollIntoView({ block: "start", behavior: "instant" });
          lastPosition = window.scrollY;
        }
        restoreHeading = "";
      });
    }
    if (!handledInitialDocument) {
      const navigation = performance.getEntriesByType("navigation")[0] as
        | PerformanceNavigationTiming
        | undefined;
      const hash = location.hash.slice(1);
      if (navigation?.type === "reload" && authored.has(hash) && !suspended()) {
        restoreHeading = hash;
        if (document.readyState === "complete") restoreReload();
        else window.addEventListener("load", restoreReload, { once: true });
      } else handledInitialDocument = true;
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", markIntent, { passive: true });
    window.addEventListener("touchmove", markIntent, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", cancel);
    window.addEventListener("popstate", cancel);
    document.addEventListener("click", onAnchor, true);
    return () => {
      cancel();
      window.removeEventListener("load", restoreReload);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", markIntent);
      window.removeEventListener("touchmove", markIntent);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("hashchange", cancel);
      window.removeEventListener("popstate", cancel);
      document.removeEventListener("click", onAnchor, true);
    };
  }, [pathname, toc]);

  return null;
}

function TocLinks({
  nodes,
  onNavigate,
  depth = 0,
}: {
  nodes: TocNode[];
  onNavigate?: () => void;
  depth?: number;
}) {
  const activeAnchor = useActiveAnchor();
  return (
    <ul
      data-toc-child-list={depth > 0 ? "" : undefined}
      className={depth > 0 ? navChildren : undefined}
    >
      {nodes.map((node) => {
        const active = node.url === `#${activeAnchor}`;
        const within = containsAnchor(node, activeAnchor);
        const hasChildren = node.children.length > 0;
        return (
          <li key={node.url}>
            <TOCItem
              href={node.url}
              aria-current={active ? "location" : undefined}
              onClick={onNavigate}
              className={cn(
                "site-nav-item flex min-w-0 items-center text-sm transition-colors",
                depth === 0 && "min-[1440px]:ps-[calc(var(--nav-item-inline)+5px)]",
                navLink,
                "text-muted-foreground",
                hasChildren && "font-medium",
                within && "text-foreground",
                active && navSelected,
              )}
            >
              <span className="min-w-0 flex-1 line-clamp-2 leading-4">{node.title}</span>
            </TOCItem>
            {hasChildren && (
              <TocLinks
                nodes={node.children}
                depth={depth + 1}
                {...(onNavigate ? { onNavigate } : {})}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}

function DocsContribution() {
  return (
    <div data-docs-contribution className="shrink-0 border-t border-border bg-background px-3 py-3">
      <div className="space-y-1.5">
        <p className="flex items-center gap-2 text-xs font-medium text-foreground">
          <GitPullRequest aria-hidden className="size-3.5 shrink-0 text-link" />
          Contribute to Feature Kit
        </p>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Improve the documentation, report issues, or contribute new reusable capabilities.
        </p>
      </div>
      <Link
        href="/docs/contributing"
        className="-ms-1 mt-1 inline-flex min-h-9 items-center gap-1.5 px-1 py-1 text-xs font-medium text-link underline underline-offset-4 hover:decoration-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        Contributing guide <ArrowUpRight aria-hidden className="size-3.5 shrink-0" />
      </Link>
    </div>
  );
}

function DocsStar() {
  return (
    <div data-docs-star className="shrink-0 border-t border-border bg-background px-3 py-3">
      <div className="space-y-1.5">
        <p className="flex items-center gap-2 text-xs font-medium text-foreground">
          <Star aria-hidden className="size-3.5 shrink-0 text-link" />
          Star Feature Kit
        </p>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Star the repository to help more developers discover Feature Kit.
        </p>
      </div>
      <a
        href={githubUrl}
        target="_blank"
        rel="noreferrer"
        className="-ms-1 mt-1 inline-flex min-h-9 items-center gap-1.5 px-1 py-1 text-xs font-medium text-link underline underline-offset-4 hover:decoration-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <span className="min-w-0">Star on GitHub</span>
        <ArrowUpRight aria-hidden className="size-3.5 shrink-0" />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </div>
  );
}

function DocsRailGap() {
  return (
    <div
      aria-hidden
      className="h-[var(--site-header-height)] shrink-0 border-t border-border bg-secondary/30"
    />
  );
}

function DocsSponsor() {
  return (
    <div
      data-docs-sponsor
      className="shrink-0 border-t border-border bg-primary px-3 pb-3 pt-3 text-primary-foreground"
    >
      <div className="space-y-1.5">
        <p className="flex items-center gap-2 text-xs font-medium text-primary-foreground">
          <Heart aria-hidden className="size-3.5 shrink-0" />
          Support Feature Kit
        </p>
        <p className="text-xs leading-relaxed text-primary-foreground">
          If these open-source kits save you time, consider supporting their ongoing development.
        </p>
      </div>
      <a
        href={sponsorUrl}
        target="_blank"
        rel="noreferrer"
        className="-ms-1 mt-1 inline-flex min-h-9 items-center gap-1.5 px-1 py-1 text-xs font-medium text-primary-foreground underline underline-offset-4 hover:decoration-2 focus-visible:outline-2 focus-visible:-outline-offset-2! focus-visible:outline-primary-foreground!"
      >
        <GitHubIcon aria-hidden className="size-3.5 shrink-0" />
        <span className="min-w-0">Sponsor on GitHub</span>
        <ArrowUpRight aria-hidden className="size-3.5 shrink-0" />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </div>
  );
}

export function DocsRailActions() {
  return (
    <>
      <DocsContribution />
      <DocsRailGap />
      <DocsStar />
      <DocsRailGap />
      <DocsSponsor />
    </>
  );
}

function MobileDocsToc({ toc, nodes }: { toc: TableOfContents; nodes: TocNode[] }) {
  const [open, setOpen] = useState(false);
  const activeAnchor = useActiveAnchor();
  const active = toc.find((item) => item.url === `#${activeAnchor}`);
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1440px)");
    const close = () => setOpen(false);
    function measureSticky() {
      const element = stickyRef.current;
      if (!element) return;
      const rect = element.getBoundingClientRect();
      const stickyTop = Number.parseFloat(getComputedStyle(element).top);
      element.toggleAttribute(
        "data-toc-stuck",
        !desktop.matches && rect.height > 0 && rect.top <= stickyTop + 1,
      );
    }
    const onBreakpointChange = () => {
      if (desktop.matches) close();
      measureSticky();
    };
    measureSticky();
    desktop.addEventListener("change", onBreakpointChange);
    window.addEventListener("popstate", close);
    window.addEventListener("scroll", measureSticky, { passive: true });
    window.addEventListener("resize", measureSticky);
    return () => {
      desktop.removeEventListener("change", onBreakpointChange);
      window.removeEventListener("popstate", close);
      window.removeEventListener("scroll", measureSticky);
      window.removeEventListener("resize", measureSticky);
    };
  }, []);

  return (
    <div
      ref={stickyRef}
      data-mobile-toc
      className="sticky top-[calc(var(--site-header-height)+var(--docs-bar-height))] z-20 min-w-0 border-b border-border bg-background min-[1440px]:hidden"
    >
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={
            <Button
              variant="ghost"
              className="flex h-[var(--docs-bar-height)] w-full rounded-none bg-secondary/35 p-0 text-start hover:bg-hover-surface focus-visible:-outline-offset-2"
              aria-label="On this page"
            />
          }
        >
          <span className="chrome-icon-cell h-full shrink-0 text-link" aria-hidden>
            <ListTree className="size-4" />
          </span>
          <span className="min-w-0 flex-1 px-3">
            <span className="block truncate text-sm font-medium">On this page</span>
            {active ? (
              <span className="block truncate text-xs font-normal text-muted-foreground">
                {active.title}
              </span>
            ) : null}
          </span>
          <span
            className="shrink-0 px-1.5 text-[10px] tabular-nums text-muted-foreground"
            aria-hidden
          >
            {toc.length}
          </span>
          <span className="chrome-icon-cell h-full shrink-0 text-muted-foreground" aria-hidden>
            <ChevronDown className="size-4" />
          </span>
        </SheetTrigger>
        <SheetContent
          side="right"
          showCloseButton={false}
          className="z-[60] min-w-0 gap-0 bg-background data-[side=right]:h-dvh data-[side=right]:w-full data-[side=right]:sm:max-w-md rtl:data-[side=right]:right-auto rtl:data-[side=right]:left-0"
          data-lenis-prevent
        >
          <SheetHeader className="flex shrink-0 flex-row items-center justify-between gap-3 border-b border-border p-4">
            <div className="min-w-0 space-y-1">
              <SheetTitle className="text-base font-semibold">On this page</SheetTitle>
              <SheetDescription>Jump to any of the {toc.length} headings.</SheetDescription>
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
            ref={scrollRef}
            className={cn(
              "flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain",
              navScrollbar,
              navScrollFade,
            )}
            data-lenis-prevent
          >
            <nav
              aria-label="Mobile table of contents"
              className="min-w-0 shrink-0 border-b border-border"
            >
              <ScrollProvider containerRef={scrollRef}>
                <TocLinks nodes={nodes} onNavigate={() => setOpen(false)} />
              </ScrollProvider>
            </nav>
            <DotGrid />
            <DocsRailActions />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function DocsToc({ toc, mobile = false }: { toc: TableOfContents; mobile?: boolean }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  if (toc.length === 0) return null;
  const nodes = getHeadingTree(toc);
  const title = (
    <>
      <span className="min-w-0 flex-1 truncate px-3 font-medium text-foreground min-[1440px]:ps-[17px]">
        On this page
      </span>
    </>
  );
  if (mobile) return <MobileDocsToc toc={toc} nodes={nodes} />;
  return (
    <aside className="relative hidden min-w-0 self-stretch border-s border-border bg-secondary/40 min-[1440px]:block">
      <nav
        data-docs-toc-rail
        aria-label="On this page"
        className={cn(
          "sticky top-[calc(var(--site-header-height)+var(--docs-bar-height)-1px)] -mt-px flex h-full max-h-[calc(100dvh-var(--site-header-height)-var(--docs-bar-height)+1px)] min-h-0 flex-col overflow-y-auto overscroll-contain overscroll-y-auto! border-t border-border bg-background text-sm",
          navScrollbar,
          navScrollFade,
        )}
        data-lenis-prevent
      >
        <div className="flex min-h-9 shrink-0 items-center bg-secondary/35 pt-3 pb-2 text-sm">
          {title}
          <span className="me-3 px-1.5 text-[10px] tabular-nums text-muted-foreground">
            {toc.length}
          </span>
        </div>
        <ScrollProvider containerRef={scrollRef}>
          <div
            ref={scrollRef}
            data-docs-toc-list-scroll
            className={cn(
              "border-b border-border pb-2",
              tocListScroll,
              toc.length < 3 && "min-h-0 shrink-0",
              navScrollbar,
              navScrollFade,
            )}
          >
            <TocLinks nodes={nodes} />
          </div>
        </ScrollProvider>
        <DotGrid />
        <DocsRailActions />
      </nav>
    </aside>
  );
}
