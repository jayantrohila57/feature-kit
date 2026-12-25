"use client";

import { Button } from "@packages/ui/components/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@packages/ui/components/tabs";
import { cn } from "@packages/ui/lib/utils";
import { Bot, Code2, Eye, Maximize2, Monitor, Smartphone, Tablet } from "lucide-react";
import { usePathname } from "next/navigation";
import { type ReactNode, useState } from "react";
import { CodeViewer, CopyButton } from "../code/index";
import { getExampleAgentPrompt } from "./preview.agent-prompt";

const devices = [
  { name: "Mobile", width: 375, icon: Smartphone },
  { name: "Tablet", width: 768, icon: Tablet },
  { name: "Desktop", width: 1280, icon: Monitor },
] as const;

const minWidth = 280;
const maxWidth = 1440;

function PreviewViewport({ children }: { children: ReactNode }) {
  const [width, setWidth] = useState<number | null>(null);

  return (
    <>
      <div className="grid border-b border-border bg-background xl:grid-cols-[minmax(0,1fr)_auto]">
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
            onClick={() => setWidth(null)}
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
              onClick={() => setWidth(preset)}
            >
              <Icon aria-hidden /> <span>{name}</span>
            </Button>
          ))}
        </fieldset>
        <label className="flex min-h-[var(--chrome-row-height)] min-w-0 flex-wrap items-center gap-3 px-3 text-xs text-muted-foreground">
          <span>Width</span>
          <input
            type="range"
            min={minWidth}
            max={maxWidth}
            step={1}
            value={width ?? devices[2].width}
            aria-label="Adjust preview container width"
            aria-valuetext={width === null ? "Fit available width" : `${width} pixels`}
            onChange={(event) => setWidth(Number(event.currentTarget.value))}
            className="w-24 max-w-full cursor-pointer accent-primary sm:w-32"
          />
          <output className="min-w-16 text-right font-mono tabular-nums">
            {width === null ? "Auto" : `${width}px`}
          </output>
        </label>
      </div>
      <div className="flex min-w-0 overflow-x-auto bg-secondary/25 p-3 sm:p-5" data-lenis-prevent>
        <div
          data-preview-viewport
          className="@container/preview relative mx-auto min-w-0 shrink-0 border border-border bg-background"
          style={{ width: width ?? "100%" }}
        >
          <div className="min-w-0 p-4 @sm/preview:p-6 @lg/preview:p-8 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
            {children}
          </div>
        </div>
      </div>
      <p className="border-t bg-background px-4 py-2 text-xs text-muted-foreground">
        Preview width controls the component container; viewport media queries still follow the
        page. Scroll within the preview when a selected width is wider than the available space.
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
}: {
  title: string;
  code: string;
  children: ReactNode;
  filename?: string;
  language?: string;
  registryItems?: readonly string[];
}) {
  const pathname = usePathname();
  const prompt = registryItems?.length
    ? getExampleAgentPrompt({ title, code, pathname, items: registryItems })
    : null;
  return (
    <section
      className="my-6 min-w-0 overflow-hidden border-y border-border bg-background"
      aria-label={title}
    >
      <Tabs defaultValue="preview" className="gap-0">
        <div className="flex min-h-[var(--chrome-row-height)] flex-wrap items-stretch border-b border-border bg-secondary/35">
          <div className="flex min-w-0 flex-1 basis-full items-stretch sm:basis-0">
            <span className="chrome-icon-cell border-e border-border" aria-hidden>
              <Eye className="size-4 text-link" />
            </span>
            <span className="flex min-w-0 flex-1 items-center px-3 text-sm font-medium">
              {title}
            </span>
          </div>
          <TabsList
            aria-label="Example view"
            className="h-[var(--chrome-row-height)] group-data-horizontal/tabs:h-[var(--chrome-row-height)] w-full shrink-0 divide-x divide-border rounded-none border-t border-border bg-transparent p-0 sm:w-auto sm:border-s sm:border-t-0"
          >
            <TabsTrigger
              value="preview"
              className="h-full flex-1 cursor-pointer rounded-none border-0 px-3 hover:bg-hover-surface data-active:bg-primary/10 dark:data-active:bg-primary/10 data-active:text-link"
            >
              <Eye aria-hidden /> Preview
            </TabsTrigger>
            <TabsTrigger
              value="code"
              className="h-full flex-1 cursor-pointer rounded-none border-0 px-3 hover:bg-hover-surface data-active:bg-primary/10 dark:data-active:bg-primary/10 data-active:text-link"
            >
              <Code2 aria-hidden /> Code
            </TabsTrigger>
            {prompt ? (
              <TabsTrigger
                value="agent-prompt"
                className="h-full flex-1 cursor-pointer rounded-none border-0 px-2 hover:bg-hover-surface data-active:bg-primary/10 dark:data-active:bg-primary/10 data-active:text-link"
              >
                <Bot aria-hidden /> Agent prompt
              </TabsTrigger>
            ) : null}
          </TabsList>
        </div>
        <TabsContent value="preview" className="min-w-0 bg-background">
          <PreviewViewport>{children}</PreviewViewport>
        </TabsContent>
        <TabsContent value="code" className="min-w-0">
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
                Copy this prompt into your coding agent. It adapts installation to the actual
                project structure and package manager.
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
