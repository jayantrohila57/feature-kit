"use client";

import { getRegisteredItem } from "@modules/registry";
import { Button } from "@packages/ui/components/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@packages/ui/components/tabs";
import { cn } from "@packages/ui/lib/utils";
import {
  ArrowUpRight,
  Bot,
  ChevronLeft,
  ChevronRight,
  Code2,
  Eye,
  FileCode,
  Maximize2,
  Monitor,
  Smartphone,
  Tablet,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { CodeViewer, CopyButton } from "../code/index";
import {
  DocsLocalizationControls,
  DocsPreviewLocalization,
} from "../localization/docs-localization";
import { getExampleAgentPrompt } from "./preview.agent-prompt";

const devices = [
  { name: "Mobile", width: 375, icon: Smartphone },
  { name: "Tablet", width: 768, icon: Tablet },
  { name: "Desktop", width: 1280, icon: Monitor },
] as const;

const minWidth = 280;
const maxWidth = 1440;

type PreviewMetrics = {
  available: number;
  rendered: number;
  canScrollLeft: boolean;
  canScrollRight: boolean;
};

function PreviewViewport({
  children,
  mobileFirst = true,
}: {
  children: ReactNode;
  mobileFirst?: boolean;
}) {
  const mobileWidth = devices[0].width;
  const [width, setWidth] = useState<number | null>(mobileFirst ? mobileWidth : null);
  const canvasRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [metrics, setMetrics] = useState<PreviewMetrics>({
    available: 0,
    rendered: 0,
    canScrollLeft: false,
    canScrollRight: false,
  });

  const measure = useCallback(() => {
    const canvas = canvasRef.current;
    const viewport = viewportRef.current;
    if (!canvas || !viewport) return;
    const styles = window.getComputedStyle(canvas);
    const available = Math.max(
      0,
      Math.floor(
        canvas.clientWidth -
          Number.parseFloat(styles.paddingLeft) -
          Number.parseFloat(styles.paddingRight),
      ),
    );
    const rendered = Math.round(viewport.getBoundingClientRect().width);
    const canScrollLeft = canvas.scrollLeft > 1;
    const canScrollRight = canvas.scrollLeft + canvas.clientWidth < canvas.scrollWidth - 1;
    setMetrics((previous) =>
      previous.available === available &&
      previous.rendered === rendered &&
      previous.canScrollLeft === canScrollLeft &&
      previous.canScrollRight === canScrollRight
        ? previous
        : { available, rendered, canScrollLeft, canScrollRight },
    );
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const viewport = viewportRef.current;
    if (!canvas || !viewport) return;
    const observer = new ResizeObserver(measure);
    observer.observe(canvas);
    observer.observe(viewport);
    measure();
    return () => observer.disconnect();
  }, [measure]);

  function chooseWidth(next: number | null) {
    // A new preset starts at the beginning; never leave the leading fields off-screen.
    if (canvasRef.current) canvasRef.current.scrollLeft = 0;
    setWidth(next);
    measure();
  }

  function pan(direction: -1 | 1) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.scrollBy({
      left: direction * Math.max(120, Math.floor(canvas.clientWidth * 0.75)),
      behavior: "auto",
    });
    measure();
  }

  const hasOverflow = metrics.canScrollLeft || metrics.canScrollRight;
  const mobilePreset = width === mobileWidth;
  const exceedsCanvas =
    width !== null && !mobilePreset && metrics.available > 0 && width > metrics.available;
  const sliderWidth =
    width ?? Math.min(maxWidth, Math.max(minWidth, metrics.rendered || devices[2].width));

  return (
    <>
      <div className="grid min-w-0 border-b border-border bg-background xl:grid-cols-[minmax(0,1fr)_auto]">
        <fieldset className="grid min-w-0 grid-cols-2 gap-px border-b border-border bg-border sm:grid-cols-4 xl:border-b-0 xl:border-e">
          <legend className="sr-only">Preview container width</legend>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className={cn(
              "h-[var(--chrome-row-height)] min-w-0 rounded-none bg-background px-1",
              width === null && "bg-primary/10 text-link",
            )}
            aria-pressed={width === null}
            onClick={() => chooseWidth(null)}
          >
            <Maximize2 aria-hidden /> Fit
          </Button>
          {devices.map(({ name, width: preset, icon: Icon }) => (
            <Button
              key={name}
              type="button"
              size="sm"
              variant="ghost"
              className={cn(
                "h-[var(--chrome-row-height)] min-w-0 rounded-none bg-background px-1",
                width === preset && "bg-primary/10 text-link",
              )}
              aria-pressed={width === preset}
              title={`${name} · ${preset}px`}
              onClick={() => chooseWidth(preset)}
            >
              <Icon aria-hidden /> <span>{name}</span>
            </Button>
          ))}
        </fieldset>
        <div className="flex min-w-0 items-stretch">
          <label className="flex min-h-[var(--chrome-row-height)] min-w-0 flex-1 flex-wrap items-center gap-2 px-3 text-xs text-muted-foreground sm:gap-3">
            <span>Width</span>
            <input
              type="range"
              min={minWidth}
              max={maxWidth}
              step={1}
              value={sliderWidth}
              aria-label="Adjust preview container width"
              aria-valuetext={width === null ? "Fit available width" : `${width} pixels`}
              onChange={(event) => chooseWidth(Number(event.currentTarget.value))}
              className="min-w-0 flex-1 cursor-pointer accent-primary sm:w-32"
            />
            <output className="shrink-0 text-right font-mono tabular-nums">
              {width === null
                ? metrics.rendered
                  ? `Auto · ${metrics.rendered}px`
                  : "Auto"
                : mobilePreset && metrics.rendered > 0 && metrics.rendered < mobileWidth
                  ? `Mobile · ${metrics.rendered}px`
                  : `${width}px`}
            </output>
          </label>
          <DocsLocalizationControls />
        </div>
      </div>
      {(hasOverflow || exceedsCanvas) && (
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-secondary/40 px-3 py-2">
          <p className="min-w-0 flex-1 text-xs text-muted-foreground" role="status">
            {exceedsCanvas ? (
              <>
                <span className="font-medium text-foreground">{width}px preview</span> ·{" "}
                {metrics.available}px available. Scroll sideways to see the rest, or fit to this
                screen.
              </>
            ) : (
              "The example has more horizontal content. Scroll sideways to see the rest."
            )}
          </p>
          <div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              size="icon-sm"
              variant="outline"
              aria-label="Scroll preview left"
              disabled={!metrics.canScrollLeft}
              onClick={() => pan(-1)}
            >
              <ChevronLeft aria-hidden />
            </Button>
            <Button
              type="button"
              size="icon-sm"
              variant="outline"
              aria-label="Scroll preview right"
              disabled={!metrics.canScrollRight}
              onClick={() => pan(1)}
            >
              <ChevronRight aria-hidden />
            </Button>
            {width !== null && (
              <Button type="button" size="sm" variant="outline" onClick={() => chooseWidth(null)}>
                <Maximize2 aria-hidden /> Fit screen
              </Button>
            )}
          </div>
        </div>
      )}
      <section
        ref={canvasRef}
        data-preview-canvas
        aria-label={
          hasOverflow ? "Example preview, scroll horizontally for more content" : "Example preview"
        }
        tabIndex={hasOverflow ? 0 : undefined}
        onScroll={measure}
        className="flex min-w-0 overflow-x-auto overscroll-x-contain bg-secondary/25 px-3 py-6 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:p-8"
        data-lenis-prevent
      >
        <div
          ref={viewportRef}
          data-preview-viewport
          className="@container/preview relative mx-auto min-w-0 shrink-0 border border-border bg-background"
          style={{ width: mobilePreset ? `min(${mobileWidth}px, 100%)` : (width ?? "100%") }}
        >
          <div className="min-w-0 px-5 py-14 @min-[20rem]/preview:px-7 @min-[20rem]/preview:py-16 @min-[22rem]/preview:px-8 @lg/preview:px-12 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
            {children}
          </div>
        </div>
      </section>
      <p className="border-t bg-background px-4 py-2 text-xs text-muted-foreground">
        Fit matches the space available on your screen. The size controls change the component
        container, not the page viewport. Mobile adapts to fit narrower screens.
      </p>
    </>
  );
}

export function DocsPreview({
  title,
  code,
  children,
  filename,
  language = "tsx",
  registryItems,
  agentPrompt,
  sourceHref,
  sourceLabel,
  mobileFirst = true,
}: {
  title: string;
  code: string;
  children: ReactNode;
  filename?: string;
  language?: string;
  registryItems?: readonly string[];
  /** Override Feature Kit installation guidance for a native CLI example. */
  agentPrompt?: string;
  /** Optional exact example/implementation link. Otherwise use registered payloads. */
  sourceHref?: string;
  sourceLabel?: string;
  /** Previews start in Mobile by default; larger presets remain available. Set false only for an intentionally wide example. */
  mobileFirst?: boolean;
}) {
  const pathname = usePathname();
  const prompt =
    agentPrompt ??
    (registryItems?.length
      ? getExampleAgentPrompt({ title, code, pathname, items: registryItems })
      : null);
  const sources = sourceHref
    ? [{ href: sourceHref, label: sourceLabel ?? "View source" }]
    : [...new Set(registryItems ?? [])].flatMap((name) => {
        const item = getRegisteredItem(name);
        return item
          ? [{ href: `/r/${encodeURIComponent(item.name)}.json`, label: item.title ?? item.name }]
          : [];
      });
  return (
    <section
      className="@container/preview-panel my-6 min-w-0 overflow-hidden border-y border-border bg-background"
      aria-label={title}
    >
      <Tabs defaultValue="preview" className="gap-0">
        <div className="flex min-h-[var(--chrome-row-height)] flex-wrap items-stretch border-b border-border bg-secondary/35">
          <div className="flex min-w-0 flex-1 basis-full items-stretch @min-[42rem]/preview-panel:basis-0">
            <span className="chrome-icon-cell border-e border-border" aria-hidden>
              <Eye className="size-4 text-link" />
            </span>
            <span className="flex min-w-0 flex-1 items-center px-3 text-sm font-medium">
              {title}
            </span>
          </div>
          <TabsList
            aria-label="Example view"
            className="grid h-[var(--chrome-row-height)] group-data-horizontal/tabs:h-[var(--chrome-row-height)] w-full min-w-0 shrink-0 grid-flow-col auto-cols-fr divide-x divide-border rounded-none border-t border-border bg-transparent p-0 @min-[42rem]/preview-panel:inline-flex @min-[42rem]/preview-panel:w-auto @min-[42rem]/preview-panel:border-s @min-[42rem]/preview-panel:border-t-0"
          >
            <TabsTrigger
              value="preview"
              className="h-full min-w-0 flex-1 cursor-pointer gap-1 rounded-none border-0 px-1 hover:bg-hover-surface @min-[42rem]/preview-panel:flex-none @min-[42rem]/preview-panel:px-3 data-active:bg-primary/10 dark:data-active:bg-primary/10 data-active:text-link"
            >
              <Eye aria-hidden />{" "}
              <span className="min-w-0 whitespace-normal text-center leading-tight">Preview</span>
            </TabsTrigger>
            <TabsTrigger
              value="code"
              className="h-full min-w-0 flex-1 cursor-pointer gap-1 rounded-none border-0 px-1 hover:bg-hover-surface @min-[42rem]/preview-panel:flex-none @min-[42rem]/preview-panel:px-3 data-active:bg-primary/10 dark:data-active:bg-primary/10 data-active:text-link"
            >
              <Code2 aria-hidden />{" "}
              <span className="min-w-0 whitespace-normal text-center leading-tight">Code</span>
            </TabsTrigger>
            {prompt ? (
              <TabsTrigger
                value="agent-prompt"
                className="h-full min-w-0 flex-1 cursor-pointer gap-1 rounded-none border-0 px-1 hover:bg-hover-surface @min-[42rem]/preview-panel:flex-none @min-[42rem]/preview-panel:px-3 data-active:bg-primary/10 dark:data-active:bg-primary/10 data-active:text-link"
              >
                <Bot aria-hidden />{" "}
                <span className="min-w-0 whitespace-normal text-center leading-tight">
                  Agent prompt
                </span>
              </TabsTrigger>
            ) : null}
          </TabsList>
        </div>
        <TabsContent value="preview" className="min-w-0 bg-background">
          <PreviewViewport mobileFirst={mobileFirst}>
            <DocsPreviewLocalization>{children}</DocsPreviewLocalization>
          </PreviewViewport>
        </TabsContent>
        <TabsContent value="code" className="min-w-0">
          {sources.length > 0 ? (
            <div className="grid min-w-0 gap-2 border-b border-border bg-secondary/20 p-3 text-xs">
              <span className="text-muted-foreground">
                {sourceHref ? "Source" : "Registry source and dependencies"}
              </span>
              <div className="grid min-w-0 gap-px border border-border bg-border sm:grid-cols-2">
                {sources.map(({ href, label }) => (
                  <a
                    key={href}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex min-w-0 cursor-pointer items-stretch bg-background font-medium text-foreground transition-colors hover:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                  >
                    <span className="chrome-icon-cell shrink-0 border-e border-border text-link">
                      <FileCode aria-hidden className="size-4" />
                    </span>
                    <span className="flex min-w-0 flex-1 items-center break-words px-3 py-2 group-hover:text-link">
                      {label}
                    </span>
                    <span className="chrome-icon-cell shrink-0 border-s border-border text-muted-foreground group-hover:text-link">
                      <ArrowUpRight aria-hidden className="size-3.5" />
                    </span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ))}
              </div>
            </div>
          ) : null}
          <div className="[&>figure]:my-0 [&>figure]:border-t-0">
            <CodeViewer {...(filename ? { title: filename } : {})} data-language={language}>
              <code>{code}</code>
            </CodeViewer>
          </div>
        </TabsContent>
        {prompt ? (
          <TabsContent value="agent-prompt" className="min-w-0 bg-background">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-secondary/20 p-3">
              <p className="text-xs text-muted-foreground">
                Copy this prompt into your coding agent to reproduce the example in an existing
                project.
              </p>
              <CopyButton
                text={prompt}
                label="Copy agent installation prompt"
                displayLabel="Copy prompt"
              />
            </div>
            <textarea
              readOnly
              value={prompt}
              rows={14}
              aria-label="Agent installation prompt"
              className="block w-full min-w-0 resize-y bg-background p-4 font-mono text-xs leading-relaxed focus-visible:outline-2 focus-visible:outline-ring"
              data-lenis-prevent
            />
          </TabsContent>
        ) : null}
      </Tabs>
    </section>
  );
}
