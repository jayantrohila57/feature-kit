"use client";

import {
  AnchorProvider,
  ScrollProvider,
  type TableOfContents,
  TOCItem,
  type TOCItemType,
  useActiveAnchor,
} from "@packages/fumadocs/toc";
import { cn } from "@packages/ui/lib/utils";
import { ChevronDown, Hash, ListTree } from "lucide-react";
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
              {hasChildren ? (
                <>
                  <GroupIcon>
                    <ListTree />
                  </GroupIcon>
                  <span className="min-w-0 flex-1 line-clamp-2 px-3 leading-4">{node.title}</span>
                </>
              ) : (
                <span className="flex min-w-0 flex-1 items-center gap-2 px-3">
                  <span className="icon-box icon-box-ghost" aria-hidden>
                    <Hash />
                  </span>
                  <span className="min-w-0 flex-1 line-clamp-2 leading-4">{node.title}</span>
                </span>
              )}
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
      <details ref={detailsRef} className="group mt-5 border border-border bg-background xl:hidden">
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
      </details>
    );
  }
  return (
    <aside className="relative -my-[var(--content-y)] -me-[var(--site-gutter)] hidden min-w-0 self-stretch border-s border-border bg-background xl:block">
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
        </div>
      </nav>
    </aside>
  );
}
