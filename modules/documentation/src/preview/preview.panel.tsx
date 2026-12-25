"use client";

import { Button } from "@packages/ui/components/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@packages/ui/components/tabs";
import { Code2, Eye, Maximize2, Monitor, Smartphone, Tablet } from "lucide-react";
import { type ReactNode, useState } from "react";
import { CodeViewer } from "../code/index";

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
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b bg-background p-3 sm:px-4">
        <fieldset className="flex min-w-0 flex-wrap items-center gap-1">
          <legend className="sr-only">Preview container width</legend>
          <Button
            type="button"
            size="sm"
            variant={width === null ? "secondary" : "ghost"}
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
              variant={width === preset ? "secondary" : "ghost"}
              aria-pressed={width === preset}
              title={`${name} · ${preset}px`}
              onClick={() => setWidth(preset)}
            >
              <Icon aria-hidden /> <span>{name}</span>
            </Button>
          ))}
        </fieldset>
        <label className="flex min-w-0 flex-wrap items-center gap-2 text-xs text-muted-foreground">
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
            className="w-24 max-w-full accent-primary sm:w-32"
          />
          <output className="min-w-16 text-right font-mono tabular-nums">
            {width === null ? "Auto" : `${width}px`}
          </output>
        </label>
      </div>
      <div className="flex min-w-0 overflow-x-auto bg-muted/50 p-3 sm:p-5" data-lenis-prevent>
        <div
          data-preview-viewport
          className="@container/preview relative mx-auto min-w-0 shrink-0 rounded-md bg-background ring-1 ring-border"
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
}: {
  title: string;
  code: string;
  children: ReactNode;
  filename?: string;
  language?: string;
}) {
  return (
    <section
      className="my-6 min-w-0 overflow-hidden rounded-lg border bg-secondary/50"
      aria-label={title}
    >
      <Tabs defaultValue="preview" className="gap-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-secondary px-4 py-2.5">
          <span className="text-sm font-medium">{title}</span>
          <TabsList aria-label="Example view">
            <TabsTrigger value="preview">
              <Eye aria-hidden /> Preview
            </TabsTrigger>
            <TabsTrigger value="code">
              <Code2 aria-hidden /> Code
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="preview" className="min-w-0 bg-background">
          <PreviewViewport>{children}</PreviewViewport>
        </TabsContent>
        <TabsContent value="code" className="min-w-0 p-3 sm:p-4">
          <div className="[&>figure]:my-0">
            <CodeViewer {...(filename ? { title: filename } : {})} data-language={language}>
              <code>{code}</code>
            </CodeViewer>
          </div>
        </TabsContent>
      </Tabs>
    </section>
  );
}
