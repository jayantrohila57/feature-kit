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
      className="my-6 min-w-0 overflow-hidden rounded-lg border bg-background"
      aria-label="Installation setup"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b bg-secondary p-4">
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-background text-link">
            <Terminal aria-hidden className="size-4" />
          </span>
          <div>
            <h3 className="font-semibold">Installation setup</h3>
            <p className="text-xs text-muted-foreground">
              Configure your project, not your design system.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border bg-background px-2.5 py-1 text-xs text-muted-foreground">
          <span className="size-1.5 rounded-full bg-primary" aria-hidden />{" "}
          {itemName ? "Registry item" : "Registry setup only"}
        </span>
      </header>
      <div className="space-y-6 p-4 sm:p-5">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            01 · Project layout
          </p>
          <Tabs
            value={layout}
            onValueChange={(value) => {
              if (value === "single" || value === "monorepo") setLayout(value);
            }}
          >
            <TabsList aria-label="Project layout" className="w-full justify-start sm:w-fit">
              <TabsTrigger value="single" disabled={supportedLayout === "monorepo"}>
                Single app
              </TabsTrigger>
              <TabsTrigger value="monorepo" disabled={supportedLayout === "single"}>
                Monorepo
              </TabsTrigger>
            </TabsList>
            {(["single", "monorepo"] as const).map((value) => (
              <TabsContent
                value={value}
                key={value}
                className="rounded-lg border bg-secondary/70 p-3 text-sm"
              >
                <p className="mb-3 font-medium">{installLayouts[value].context}</p>
                <div className="space-y-2.5 font-mono text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Folder className="size-4 shrink-0 text-link" aria-hidden />
                    <span className="break-all">{installLayouts[value].source}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Package className="size-4 shrink-0" aria-hidden />
                    <span className="break-all">{installLayouts[value].dependencies}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link2 className="size-4 shrink-0" aria-hidden />
                    <span className="break-words">{installLayouts[value].ui}</span>
                  </div>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </div>
        <fieldset className="min-w-0 space-y-2">
          <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            02 · Package manager
          </legend>
          <div className="flex flex-wrap gap-1 rounded-lg border bg-secondary p-1">
            {packageManagers.map((option) => (
              <Button
                key={option.id}
                variant="ghost"
                size="default"
                aria-pressed={manager === option.id}
                className={cn(
                  "min-w-14 flex-1 font-mono text-xs",
                  manager === option.id &&
                    "bg-background text-foreground shadow-xs ring-1 ring-border",
                )}
                onClick={() => setManager(option.id)}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </fieldset>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            03 · Registry namespace
          </p>
          <CodeViewer title={registryNamespace} data-language="Shell">
            <code>{command}</code>
          </CodeViewer>
          <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-link" aria-hidden /> This registers
            the namespace only; it does not overwrite or install feature source.
          </p>
        </div>
        {itemName ? (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              04 · Install this entry
            </p>
            <CodeViewer title={selected.label} data-language="Shell">
              <code>{getInstallCommand(manager, itemName)}</code>
            </CodeViewer>
            <p className="text-xs text-muted-foreground">
              Review the selected registry entry's dependencies and installation target before
              applying it.
            </p>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed bg-secondary/65 p-3 text-sm">
            <p className="font-medium">Choose a capability to install</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              This panel registers the namespace. Select a published registry entry in the Import
              Builder or catalog to get its install command.
            </p>
          </div>
        )}
        <details className="group rounded-lg border">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-3 [&::-webkit-details-marker]:hidden">
            <span className="flex items-center gap-2 text-sm font-medium">
              <Bot className="size-4 text-link" aria-hidden /> Optional agent guidance
            </span>
            <ChevronDown
              className="size-4 transition-transform group-open:rotate-180"
              aria-hidden
            />
          </summary>
          <div className="border-t p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <FileCode className="size-4" aria-hidden /> Copy-ready prompt
              </span>
              <CopyButton text={guidance} label="Copy agent guidance" />
            </div>
            <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap break-words rounded-md bg-secondary p-3 font-mono text-xs leading-relaxed">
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
