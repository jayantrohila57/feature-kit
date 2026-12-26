"use client";

import { getRegisteredItem } from "@modules/registry";
import { Button } from "@packages/ui/components/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@packages/ui/components/popover";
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
  Settings2,
  Smartphone,
  Tablet,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { type ReactNode, useCallback, useEffect, useId, useRef, useState } from "react";
import { CodeViewer, CopyButton } from "../code/index";
import {
  DocsLocalizationSettingsFields,
  DocsPreviewLocalization,
  useDocsLocalization,
} from "../localization/docs-localization";
import { getExampleAgentPrompt } from "./preview.agent-prompt";
import {
  consumerAliases as aliasOptions,
  type ConsumerAlias,
  getConsumerCode,
} from "./preview.consumer-code";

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
  const { settings } = useDocsLocalization();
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
    const maxScroll = Math.max(0, canvas.scrollWidth - canvas.clientWidth);
    const rtl = styles.direction === "rtl";
    const canScrollLeft = rtl ? canvas.scrollLeft > -maxScroll + 1 : canvas.scrollLeft > 1;
    const canScrollRight = rtl ? canvas.scrollLeft < -1 : canvas.scrollLeft < maxScroll - 1;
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
      <div
        className="flex min-h-9 min-w-0 items-center justify-between gap-2 border-b border-border px-3 py-1"
        data-preview-settings-row
      >
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 text-xs text-muted-foreground">
          <output
            aria-label="Current preview width"
            className="font-mono tabular-nums text-foreground"
          >
            {width === null
              ? `Fit · ${metrics.rendered || "auto"}${metrics.rendered ? "px" : ""}`
              : `${devices.find((device) => device.width === width)?.name ?? "Custom"} · ${mobilePreset && metrics.rendered > 0 && metrics.rendered < mobileWidth ? metrics.rendered : width}px`}
          </output>
          {(settings.enabled || settings.direction !== "inherit") && (
            <span className="font-medium text-link">
              {settings.enabled ? (settings.locale === "ar-EG" ? "AR" : "EN") : "Locale off"} ·{" "}
              {settings.direction === "inherit"
                ? settings.enabled && settings.locale === "ar-EG"
                  ? "RTL"
                  : "Auto"
                : settings.direction.toUpperCase()}
            </span>
          )}
        </div>
        <Popover>
          <PopoverTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 shrink-0 gap-1.5 px-2"
                aria-label="Preview settings"
              />
            }
          >
            <Settings2 aria-hidden /> Settings
          </PopoverTrigger>
          <PopoverContent
            data-preview-options
            align="end"
            className="max-h-[min(85dvh,36rem)] w-[min(21rem,calc(100vw-1rem))] overflow-y-auto overscroll-contain gap-4 border border-border p-4"
            data-lenis-prevent
          >
            <PopoverHeader>
              <PopoverTitle>Preview settings</PopoverTitle>
              <PopoverDescription>
                Adjust the example container and localization.
              </PopoverDescription>
            </PopoverHeader>
            <fieldset className="grid min-w-0 gap-3">
              <legend className="mb-2 text-sm font-semibold text-foreground">
                Preview container width
              </legend>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={width === null ? "secondary" : "outline"}
                  aria-pressed={width === null}
                  onClick={() => chooseWidth(null)}
                  className={cn(
                    "justify-start gap-2",
                    width === null && "ring-1 ring-inset ring-ring font-semibold",
                  )}
                >
                  <Maximize2 aria-hidden /> Fit
                  {width === null && (
                    <span aria-hidden className="ms-auto text-link">
                      ✓
                    </span>
                  )}
                </Button>
                {devices.map(({ name, width: preset, icon: Icon }) => (
                  <Button
                    key={name}
                    type="button"
                    size="sm"
                    variant={width === preset ? "secondary" : "outline"}
                    className={cn(
                      "justify-start gap-2",
                      width === preset && "ring-1 ring-inset ring-ring font-semibold",
                    )}
                    aria-pressed={width === preset}
                    title={`${name} · ${preset}px`}
                    onClick={() => chooseWidth(preset)}
                  >
                    <Icon aria-hidden /> <span>{name}</span>
                    {width === preset && (
                      <span aria-hidden className="ms-auto text-link">
                        ✓
                      </span>
                    )}
                  </Button>
                ))}
              </div>
              <label className="grid min-w-0 gap-2 text-xs font-medium">
                <span className="flex justify-between gap-2">
                  Custom width <span className="font-mono tabular-nums">{sliderWidth}px</span>
                </span>
                <input
                  type="range"
                  min={minWidth}
                  max={maxWidth}
                  step={1}
                  value={sliderWidth}
                  aria-label="Adjust preview container width"
                  aria-valuetext={width === null ? "Fit available width" : `${width} pixels`}
                  onChange={(event) => chooseWidth(Number(event.currentTarget.value))}
                  className="w-full min-w-0 cursor-pointer accent-primary"
                />
              </label>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Fit matches the available space. Presets resize the component container, not your
                page viewport. Mobile adapts to narrower screens; wider examples can be panned
                inside the canvas.
              </p>
            </fieldset>
            <div className="border-t border-border pt-3">
              <DocsLocalizationSettingsFields />
            </div>
          </PopoverContent>
        </Popover>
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
        className="flex min-w-0 overflow-x-auto overscroll-x-contain bg-secondary/25 px-2 py-6 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:p-8"
        data-lenis-prevent
      >
        <div
          ref={viewportRef}
          data-preview-viewport
          className="@container/preview relative mx-auto min-w-0 shrink-0 border border-border bg-background"
          style={{ width: mobilePreset ? `min(${mobileWidth}px, 100%)` : (width ?? "100%") }}
        >
          <div className="min-w-0 px-3 py-12 @min-[18rem]/preview:px-5 @min-[20rem]/preview:px-7 @min-[22rem]/preview:px-8 @lg/preview:px-12 @min-[20rem]/preview:py-16 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
            {children}
          </div>
        </div>
      </section>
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
  consumerAliases = false,
}: {
  title: string;
  code: string;
  children: ReactNode;
  filename?: string;
  language?: string;
  registryItems?: readonly string[];
  /** Override Feature Kit installation guidance for a native CLI example. */
  agentPrompt?: string | ((code: string, alias?: ConsumerAlias) => string);
  /** Optional exact example/implementation link. Otherwise use registered payloads. */
  sourceHref?: string;
  sourceLabel?: string;
  /** Examples start at Mobile width; use other presets or Fit for larger compositions. */
  mobileFirst?: boolean;
  /** Examples verified in standalone alias layouts and workspace consumers. */
  consumerAliases?: boolean;
}) {
  const pathname = usePathname();
  const titleId = useId();
  const [alias, setAlias] = useState<ConsumerAlias>("root");
  const selectedCode = consumerAliases ? getConsumerCode(code, alias) : code;
  const customPrompt =
    typeof agentPrompt === "function"
      ? agentPrompt(selectedCode, consumerAliases ? alias : undefined)
      : agentPrompt;
  const prompt =
    customPrompt ??
    (registryItems?.length
      ? getExampleAgentPrompt({
          title,
          code: selectedCode,
          pathname,
          items: registryItems,
          ...(consumerAliases ? { alias } : {}),
        })
      : null);
  const rawSources = sourceHref
    ? [{ href: sourceHref, label: sourceLabel ?? "Original example source" }]
    : [];
  const registrySources = [...new Set(registryItems ?? [])].flatMap((name) => {
    const target = consumerAliases && alias === "workspace" ? `${name}-workspace` : name;
    const item = getRegisteredItem(target);
    return item
      ? [{ href: `/r/${encodeURIComponent(item.name)}.json`, label: item.title ?? item.name }]
      : [];
  });
  const sources = sourceHref && !consumerAliases ? rawSources : [...rawSources, ...registrySources];
  return (
    <section
      className="@container/preview-panel my-6 min-w-0 overflow-hidden border border-border bg-background"
      data-docs-preview
      aria-labelledby={titleId}
    >
      <Tabs defaultValue="preview" className="gap-0">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 border-b border-border bg-secondary/25 px-3 py-1">
          <div className="flex min-w-0 flex-1 basis-full items-center gap-2 py-0.5 @min-[42rem]/preview-panel:basis-0">
            <Eye
              aria-hidden
              className="hidden size-4 shrink-0 text-link @min-[24rem]/preview-panel:inline"
            />
            <span
              id={titleId}
              className="min-w-0 flex-1 break-words text-sm font-semibold leading-tight"
            >
              {title}
            </span>
          </div>
          <TabsList
            aria-label="Example view"
            className="grid min-h-9 h-auto group-data-horizontal/tabs:h-auto w-full min-w-0 shrink-0 grid-flow-col auto-cols-fr gap-1 rounded-none bg-transparent p-0 @min-[42rem]/preview-panel:inline-flex @min-[42rem]/preview-panel:w-auto"
          >
            <TabsTrigger
              value="preview"
              className="min-h-8 min-w-0 cursor-pointer gap-1 rounded-sm px-1.5 font-medium text-muted-foreground data-active:bg-primary/10 data-active:text-link data-active:font-semibold @min-[42rem]/preview-panel:flex-none @min-[42rem]/preview-panel:px-2.5"
            >
              <Eye aria-hidden className="hidden @min-[24rem]/preview-panel:inline" />{" "}
              <span className="whitespace-normal text-center leading-tight @min-[42rem]/preview-panel:whitespace-nowrap">
                Preview
              </span>
            </TabsTrigger>
            <TabsTrigger
              value="code"
              className="min-h-8 min-w-0 cursor-pointer gap-1 rounded-sm px-1.5 font-medium text-muted-foreground data-active:bg-primary/10 data-active:text-link data-active:font-semibold @min-[42rem]/preview-panel:flex-none @min-[42rem]/preview-panel:px-2.5"
            >
              <Code2 aria-hidden className="hidden @min-[24rem]/preview-panel:inline" />{" "}
              <span className="whitespace-normal text-center leading-tight @min-[42rem]/preview-panel:whitespace-nowrap">
                Code
              </span>
            </TabsTrigger>
            {prompt ? (
              <TabsTrigger
                value="agent-prompt"
                className="min-h-8 min-w-0 cursor-pointer gap-1 rounded-sm px-1.5 font-medium text-muted-foreground data-active:bg-primary/10 data-active:text-link data-active:font-semibold @min-[42rem]/preview-panel:flex-none @min-[42rem]/preview-panel:px-2.5"
              >
                <Bot aria-hidden className="hidden @min-[24rem]/preview-panel:inline" />{" "}
                <span className="whitespace-normal text-center leading-tight @min-[42rem]/preview-panel:whitespace-nowrap">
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
          {consumerAliases ? (
            <fieldset className="grid min-w-0 gap-2 border-b border-border p-3">
              <legend className="px-1 text-xs font-medium text-muted-foreground">
                Copy target
              </legend>
              <div className="grid min-w-0 grid-cols-1 gap-1 sm:grid-cols-3">
                {aliasOptions.map((option) => (
                  <Button
                    key={option.value}
                    type="button"
                    size="sm"
                    variant={alias === option.value ? "default" : "outline"}
                    aria-pressed={alias === option.value}
                    onClick={() => setAlias(option.value)}
                    className="h-auto min-w-0 flex-col items-start gap-0 whitespace-normal px-2 py-1.5 text-start"
                  >
                    <span>{option.label}</span>
                    <span className="text-xs font-mono opacity-80">{option.description}</span>
                  </Button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                Choose the alias used by your installed source. The code, registry links and agent
                prompt update together. The workspace target assumes the documented public exports.
              </p>
            </fieldset>
          ) : null}
          {sources.length > 0 ? (
            <div className="grid min-w-0 gap-2 border-b border-border bg-secondary/20 p-3 text-xs">
              <span className="text-muted-foreground">
                {sourceHref && !consumerAliases
                  ? "Source"
                  : "Example source and registry dependencies"}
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
              <code>{selectedCode}</code>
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
