"use client";

import { Button } from "@packages/ui/components/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@packages/ui/components/tabs";
import { cn } from "@packages/ui/lib/utils";
import {
  Bot,
  CheckCircle2,
  ChevronDown,
  FileCode,
  Folder,
  Link2,
  Package,
  Terminal,
} from "lucide-react";
import { useState } from "react";
import { CodeViewer, CopyButton } from "../code/index";
import {
  getAgentGuidance,
  getInstallCommand,
  getRegistryCommand,
  type InstallLayout,
  installLayouts,
  type PackageManager,
  packageManagers,
  registryNamespace,
} from "./install.config";

export function InstallPanel({
  itemName,
  supportedLayout,
}: {
  itemName?: string;
  supportedLayout?: InstallLayout;
}) {
  const [chosenLayout, setLayout] = useState<InstallLayout>("single");
  const layout = supportedLayout ?? chosenLayout;
  const [manager, setManager] = useState<PackageManager>("pnpm");
  const selected = installLayouts[layout];
  const command = getRegistryCommand(manager);
  const guidance = getAgentGuidance(manager, layout, itemName);

  return (
    <section
      className="my-6 min-w-0 overflow-hidden border-y border-border bg-background"
      aria-label="Installation setup"
    >
      <header className="flex min-h-[var(--chrome-row-height)] flex-wrap items-stretch border-b border-border bg-secondary/35">
        <span className="chrome-icon-cell border-e border-border" aria-hidden>
          <Terminal className="size-4 text-link" />
        </span>
        <h3 className="flex min-w-0 flex-1 items-center px-3 font-semibold text-sm">
          Installation setup
        </h3>
        <span className="flex items-center gap-1.5 border-s border-border px-3 text-xs text-muted-foreground">
          <span className="size-1.5 rounded-full bg-primary" aria-hidden />
          {itemName ? "Registry item" : "Registry setup only"}
        </span>
      </header>
      <div className="divide-y divide-border">
        <div>
          <p className="border-b border-border bg-secondary/20 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            01 · Project layout
          </p>
          <Tabs
            value={layout}
            className="gap-0"
            onValueChange={(value) => {
              if (value === "single" || value === "monorepo") setLayout(value);
            }}
          >
            <TabsList
              aria-label="Project layout"
              className="grid w-full grid-cols-2 divide-x divide-border rounded-none border-b border-border bg-background p-0 group-data-horizontal/tabs:h-[var(--chrome-row-height)]"
            >
              <TabsTrigger
                className="h-full cursor-pointer rounded-none border-0 hover:bg-hover-surface data-active:bg-primary/10 dark:data-active:bg-primary/10 data-active:text-link"
                value="single"
                disabled={supportedLayout === "monorepo"}
              >
                Single app
              </TabsTrigger>
              <TabsTrigger
                className="h-full cursor-pointer rounded-none border-0 hover:bg-hover-surface data-active:bg-primary/10 dark:data-active:bg-primary/10 data-active:text-link"
                value="monorepo"
                disabled={supportedLayout === "single"}
              >
                Monorepo
              </TabsTrigger>
            </TabsList>
            {(["single", "monorepo"] as const).map((value) => (
              <TabsContent value={value} key={value} className="bg-secondary/15 text-sm">
                <p className="border-b border-border px-3 py-3 font-medium">
                  {installLayouts[value].context}
                </p>
                <div className="divide-y divide-border font-mono text-xs text-muted-foreground">
                  <div className="flex min-h-[var(--chrome-row-height)] items-stretch">
                    <span className="chrome-icon-cell border-e border-border" aria-hidden>
                      <Folder className="size-4 shrink-0 text-link" aria-hidden />
                    </span>
                    <span className="flex min-w-0 flex-1 items-center break-all px-3 py-2">
                      {installLayouts[value].source}
                    </span>
                  </div>
                  <div className="flex min-h-[var(--chrome-row-height)] items-stretch">
                    <span className="chrome-icon-cell border-e border-border" aria-hidden>
                      <Package className="size-4 shrink-0" aria-hidden />
                    </span>
                    <span className="flex min-w-0 flex-1 items-center break-all px-3 py-2">
                      {installLayouts[value].dependencies}
                    </span>
                  </div>
                  <div className="flex min-h-[var(--chrome-row-height)] items-stretch">
                    <span className="chrome-icon-cell border-e border-border" aria-hidden>
                      <Link2 className="size-4 shrink-0" aria-hidden />
                    </span>
                    <span className="flex min-w-0 flex-1 items-center break-words px-3 py-2">
                      {installLayouts[value].ui}
                    </span>
                  </div>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </div>
        <fieldset className="min-w-0">
          <legend className="sr-only">Package manager</legend>
          <p
            aria-hidden
            className="border-b border-border bg-secondary/20 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground"
          >
            02 · Package manager
          </p>
          <div className="grid grid-cols-4 divide-x divide-border">
            {packageManagers.map((option) => (
              <Button
                key={option.id}
                variant="ghost"
                size="default"
                aria-pressed={manager === option.id}
                className={cn(
                  "h-[var(--chrome-row-height)] min-w-0 cursor-pointer rounded-none font-mono text-xs",
                  manager === option.id && "bg-primary/10 text-link",
                )}
                onClick={() => setManager(option.id)}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </fieldset>
        <div>
          <p className="border-b border-border bg-secondary/20 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            03 · Registry namespace
          </p>
          <CodeViewer defaultWrap title={registryNamespace} data-language="Shell">
            <code>{command}</code>
          </CodeViewer>
          <p className="flex items-start gap-2 px-3 pb-3 text-xs leading-relaxed text-muted-foreground">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-link" aria-hidden /> This registers
            the namespace only; it does not overwrite or install feature source.
          </p>
        </div>
        {itemName ? (
          <div>
            <p className="border-b border-border bg-secondary/20 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              04 · Install this entry
            </p>
            <CodeViewer defaultWrap title={selected.label} data-language="Shell">
              <code>{getInstallCommand(manager, itemName)}</code>
            </CodeViewer>
            <p className="px-3 pb-3 text-xs text-muted-foreground">
              Review the selected registry entry's dependencies and installation target before
              applying it.
            </p>
          </div>
        ) : (
          <div className="bg-secondary/25 px-3 py-4 text-sm">
            <p className="font-medium">Choose a capability to install</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              This panel registers the namespace. Select a published registry entry in the Import
              Builder or catalog to get its install command.
            </p>
          </div>
        )}
        <details className="group">
          <summary className="flex min-h-[var(--chrome-row-height)] cursor-pointer list-none items-stretch transition-colors hover:bg-hover-surface [&::-webkit-details-marker]:hidden">
            <span className="chrome-icon-cell border-e border-border" aria-hidden>
              <Bot className="size-4 text-link" />
            </span>
            <span className="flex min-w-0 flex-1 items-center px-3 text-sm font-medium">
              Optional agent guidance
            </span>
            <span className="chrome-icon-cell border-s border-border" aria-hidden>
              <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
            </span>
          </summary>
          <div className="border-t border-border p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <FileCode className="size-4" aria-hidden /> Copy-ready prompt
              </span>
              <CopyButton text={guidance} label="Copy agent guidance" />
            </div>
            <pre
              className="max-h-72 overflow-y-auto whitespace-pre-wrap break-words border border-border bg-secondary/25 p-3 font-mono text-xs leading-relaxed"
              data-lenis-prevent
            >
              {guidance}
            </pre>
            <p className="mt-2 text-xs text-muted-foreground">
              Use this as a prompt or add it to your own agent instructions. No files are written
              automatically.
            </p>
          </div>
        </details>
      </div>
    </section>
  );
}
