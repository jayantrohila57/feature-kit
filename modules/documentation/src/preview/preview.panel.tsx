"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@packages/ui/components/tabs";
import { Code2, Eye } from "lucide-react";
import type { ReactNode } from "react";
import { CodeViewer } from "../code/index";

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
      className="my-6 min-w-0 overflow-hidden rounded-xl border bg-background"
      aria-label={title}
    >
      <Tabs defaultValue="preview" className="gap-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/20 px-4 py-2.5">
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
          <div className="relative min-w-0 overflow-hidden p-5 sm:p-8">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(var(--border)_1px,transparent_1px)] [background-size:16px_16px]"
            />
            <div className="relative mx-auto max-w-lg [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
              {children}
            </div>
          </div>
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
