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
import { cn } from "@packages/ui/lib/utils";
import { ArrowUpRight, ChevronDown, Hash, Heart, ListTree } from "lucide-react";
import { type ReactNode, useRef } from "react";

import { GroupIcon, navChildren, navLink, navRow } from "../navigation/navigation.cells";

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
    <ul className={depth > 0 ? navChildren : undefined}>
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
                navRow,
                navLink,
                "text-muted-foreground",
                hasChildren && "font-medium",
                within && "text-foreground",
                active && "bg-secondary/70 font-medium text-link",
              )}
            >
              <GroupIcon>{hasChildren ? <ListTree /> : <Hash />}</GroupIcon>
              <span className="min-w-0 flex-1 line-clamp-2 px-3 leading-4">{node.title}</span>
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

function DocsSponsor() {
  return (
    <div className="border-t border-border bg-secondary/20">
      <div className="space-y-2 px-3 py-4">
        <p className="flex items-center gap-2 text-xs font-medium text-foreground">
          <Heart aria-hidden className="size-3.5 shrink-0 text-link" />
          Support Feature Kit
        </p>
        <p className="text-xs leading-relaxed text-muted-foreground">
          If these open-source kits save you time, consider supporting their ongoing development.
        </p>
      </div>
      <a
        href={sponsorUrl}
        target="_blank"
        rel="noreferrer"
        className="flex min-h-[var(--chrome-row-height)] items-center gap-2 border-t border-border px-3 py-2 text-xs font-medium text-link transition-colors hover:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <span className="min-w-0 flex-1">Sponsor on GitHub</span>
        <ArrowUpRight aria-hidden className="size-3.5 shrink-0" />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </div>
  );
}

export function DocsToc({ toc, mobile = false }: { toc: TableOfContents; mobile?: boolean }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const detailsRef = useRef<HTMLDetailsElement>(null);
  if (toc.length === 0) return null;
  const nodes = getHeadingTree(toc);
  const title = (
    <>
      <span className="min-w-0 flex-1 truncate px-3 font-medium text-foreground">On this page</span>
    </>
  );
  if (mobile) {
    return (
      <details ref={detailsRef} className="group border-b border-border bg-background xl:hidden">
        <summary className="flex h-[var(--docs-bar-height)] cursor-pointer list-none items-center bg-secondary/35 text-sm group-open:border-b group-open:border-border [&::-webkit-details-marker]:hidden">
          {title}
          <span className="me-3 icon-box icon-box-ghost text-muted-foreground" aria-hidden>
            <ChevronDown className="transition-transform group-open:rotate-180" />
          </span>
        </summary>
        <nav aria-label="Mobile table of contents">
          <TocLinks
            nodes={nodes}
            onNavigate={() => {
              if (detailsRef.current) detailsRef.current.open = false;
            }}
          />
        </nav>
        <DocsSponsor />
      </details>
    );
  }
  return (
    <aside className="relative hidden min-w-0 self-stretch border-s border-border bg-secondary/40 xl:block">
      <nav
        aria-label="On this page"
        className="sticky top-[calc(var(--site-header-height)+var(--docs-bar-height))] flex max-h-[calc(100dvh-var(--site-header-height)-var(--docs-bar-height))] min-h-0 flex-col bg-background text-sm"
      >
        <div className={cn(navRow, "shrink-0 bg-secondary/35")}>
          {title}
          <span className="me-3 rounded-sm border bg-background px-1.5 text-[10px] tabular-nums text-muted-foreground">
            {toc.length}
          </span>
        </div>
        <div
          ref={scrollRef}
          className="min-h-0 overflow-y-auto overscroll-contain"
          data-lenis-prevent
        >
          <ScrollProvider containerRef={scrollRef}>
            <TocLinks nodes={nodes} />
          </ScrollProvider>
          <DocsSponsor />
        </div>
      </nav>
    </aside>
  );
}
