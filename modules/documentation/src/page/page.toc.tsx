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
import { ChevronDown, ListTree } from "lucide-react";
import { type ReactNode, useRef } from "react";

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

function TocLinks({ nodes, onNavigate }: { nodes: TocNode[]; onNavigate?: () => void }) {
  const activeAnchor = useActiveAnchor();
  return (
    <ul className="space-y-0.5 border-s border-border ps-2">
      {nodes.map((node) => {
        const active = node.url === `#${activeAnchor}`;
        const within = containsAnchor(node, activeAnchor);
        return (
          <li key={node.url} className="relative">
            <TOCItem
              href={node.url}
              aria-current={active ? "location" : undefined}
              onClick={onNavigate}
              className={cn(
                "relative block min-w-0 rounded-md px-2.5 py-1.5 text-[13px] leading-5 text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
                node.children.length > 0 && "font-medium",
                within && "text-foreground",
                active &&
                  "bg-primary/10 font-medium text-link before:absolute before:-start-[9px] before:top-1 before:bottom-1 before:w-0.5 before:rounded-full before:bg-primary",
              )}
            >
              {node.title}
            </TOCItem>
            {node.children.length > 0 && (
              <div className="ms-3 mt-0.5">
                <TocLinks nodes={node.children} {...(onNavigate ? { onNavigate } : {})} />
              </div>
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
    <span className="inline-flex items-center gap-2 font-medium text-foreground">
      <span className="icon-box icon-box-ghost text-muted-foreground" aria-hidden>
        <ListTree />
      </span>
      On this page
    </span>
  );
  if (mobile) {
    return (
      <details
        ref={detailsRef}
        className="group mt-5 rounded-md border bg-secondary/70 px-3 py-2.5 xl:hidden"
      >
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm [&::-webkit-details-marker]:hidden">
          {title}
          <span className="icon-box icon-box-ghost text-muted-foreground" aria-hidden>
            <ChevronDown className="transition-transform group-open:rotate-180" />
          </span>
        </summary>
        <nav aria-label="Mobile table of contents" className="mt-2 border-t pt-2">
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
    <aside className="relative hidden min-w-0 self-stretch ps-4 before:absolute before:-top-[var(--content-y)] before:-bottom-[var(--content-y)] before:start-0 before:w-px before:bg-border xl:block">
      <nav
        aria-label="On this page"
        className="sticky top-[calc(var(--site-header-height)+var(--docs-bar-height)+var(--content-y))] flex max-h-[calc(100dvh-var(--site-header-height)-var(--docs-bar-height)-var(--content-y)-1.5rem)] min-h-0 flex-col rounded-lg border border-border bg-secondary/70 text-sm"
      >
        <div className="flex shrink-0 items-center justify-between gap-2 border-b bg-secondary px-3 py-2.5 rounded-t-lg">
          {title}
          <span className="rounded-sm border bg-background px-1.5 text-[10px] tabular-nums text-muted-foreground">
            {toc.length}
          </span>
        </div>
        <div
          ref={scrollRef}
          className="min-h-0 overflow-y-auto overscroll-contain px-2.5 py-2"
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
