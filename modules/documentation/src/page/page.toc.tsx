"use client";

import { sponsorUrl } from "@modules/website/navigation";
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
import { ArrowUpRight, ChevronDown, GitPullRequest, Heart, ListTree, X } from "lucide-react";
import Link from "next/link";
import { type ReactNode, useEffect, useRef, useState } from "react";

import {
  navChildren,
  navLink,
  navScrollbar,
  navSelected,
  SidebarRemainder,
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
      {children}
    </AnchorProvider>
  );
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
        className="-ms-1 mt-1 inline-flex min-h-9 items-center gap-1.5 px-1 py-1 text-xs font-medium text-primary-foreground underline underline-offset-4 hover:decoration-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-foreground"
      >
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
      <div
        aria-hidden
        className="h-[var(--site-header-height)] shrink-0 border-t border-border bg-secondary/30"
      />
      <DocsSponsor />
    </>
  );
}

function MobileDocsToc({ toc, nodes }: { toc: TableOfContents; nodes: TocNode[] }) {
  const [open, setOpen] = useState(false);
  const activeAnchor = useActiveAnchor();
  const active = toc.find((item) => item.url === `#${activeAnchor}`);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1440px)");
    const close = () => setOpen(false);
    const onBreakpointChange = () => {
      if (desktop.matches) close();
    };
    desktop.addEventListener("change", onBreakpointChange);
    window.addEventListener("popstate", close);
    return () => {
      desktop.removeEventListener("change", onBreakpointChange);
      window.removeEventListener("popstate", close);
    };
  }, []);

  return (
    <div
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
            <SidebarRemainder />
            <DocsRailActions />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function DocsToc({ toc, mobile = false }: { toc: TableOfContents; mobile?: boolean }) {
  const scrollRef = useRef<HTMLElement>(null);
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
        ref={scrollRef}
        aria-label="On this page"
        className={cn(
          "sticky top-[calc(var(--site-header-height)+var(--docs-bar-height)-1px)] -mt-px flex h-full max-h-[calc(100dvh-var(--site-header-height)-var(--docs-bar-height)+1px)] min-h-0 flex-col overflow-y-auto overscroll-contain border-t border-border bg-background text-sm",
          navScrollbar,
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
          <div className="shrink-0 border-b border-border pb-2">
            <TocLinks nodes={nodes} />
          </div>
        </ScrollProvider>
        <SidebarRemainder />
        <DocsRailActions />
      </nav>
    </aside>
  );
}
