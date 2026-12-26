"use client";

import { Button } from "@packages/ui/components/button";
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
import Link from "next/link";
import { useState } from "react";
import { CodeViewer, CopyButton } from "../code/index";
import {
  getAgentGuidance,
  getInfoCommand,
  getInstallCommand,
  getRegistryCommand,
  type InstallLayout,
  installLayouts,
  type PackageManager,
  packageManagers,
  registryNamespace,
  testedShadcnVersion,
} from "./install.config";

export function InstallPanel({
  itemName,
  supportedLayout,
  layoutLinks,
  quickStart = false,
}: {
  itemName?: string;
  supportedLayout?: InstallLayout;
  layoutLinks?: Record<InstallLayout, string>;
  /** Show the shortest complete installation path for the selected layout. */
  quickStart?: boolean;
}) {
  const [chosenLayout, setLayout] = useState<InstallLayout>("single");
  const layout = supportedLayout ?? chosenLayout;
  const [manager, setManager] = useState<PackageManager>("pnpm");
  const selected = installLayouts[layout];
  const selectedItem =
    itemName ??
    (quickStart ? (layout === "single" ? "field-text" : "field-text-workspace") : undefined);
  const version = quickStart ? testedShadcnVersion : "latest";
  const command = getRegistryCommand(manager, version);
  const guidance = getAgentGuidance(manager, layout, selectedItem, version);

  return (
    <section
      className="my-6 min-w-0 overflow-hidden border-y border-border bg-background"
      aria-label="Installation setup"
    >
      <header className="flex min-h-[var(--chrome-row-height)] flex-wrap items-stretch bg-secondary/35">
        <span
          className="flex size-[var(--chrome-row-height)] shrink-0 items-center justify-center"
          aria-hidden
        >
          <Terminal className="size-4 text-link" />
        </span>
        <h3 className="flex min-w-0 flex-1 items-center px-1 font-semibold text-sm">
          Installation setup
        </h3>
        <span className="flex items-center gap-1.5 px-3 text-xs text-muted-foreground">
          <span className="size-1.5 rounded-full bg-primary" aria-hidden />
          {quickStart
            ? "Text field quick start"
            : selectedItem
              ? "Registry item"
              : "Registry setup only"}
        </span>
      </header>
      <div className="divide-y divide-border">
        <div>
          <p className="px-3 pt-4 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            01 · Project layout
          </p>
          {layoutLinks ? (
            <nav aria-label="Installation layout" className="grid grid-cols-2 gap-1 px-3 pb-3">
              {(["single", "monorepo"] as const).map((value) => (
                <Link
                  key={value}
                  href={layoutLinks[value]}
                  data-site-segment
                  aria-current={layout === value ? "page" : undefined}
                  className={cn(
                    "flex h-[var(--chrome-row-height)] items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-hover-surface focus-visible:outline-2 focus-visible:outline-ring",
                    layout === value && "bg-primary/10 text-link",
                  )}
                >
                  {installLayouts[value].label}
                </Link>
              ))}
            </nav>
          ) : (
            <fieldset className="grid grid-cols-2 gap-1 px-3 pb-3">
              <legend className="sr-only">Project layout</legend>
              {(["single", "monorepo"] as const).map((value) => (
                <Button
                  key={value}
                  type="button"
                  variant="ghost"
                  data-site-segment
                  aria-pressed={layout === value}
                  disabled={Boolean(supportedLayout && supportedLayout !== value)}
                  className={cn(
                    "h-[var(--chrome-row-height)]",
                    layout === value && "bg-primary/10 text-link",
                  )}
                  onClick={() => setLayout(value)}
                >
                  {installLayouts[value].label}
                </Button>
              ))}
            </fieldset>
          )}
          <div className="bg-secondary/15 text-sm">
            <p className="px-3 pt-3 pb-1 font-medium">{selected.context}</p>
            <div className="font-mono text-xs text-muted-foreground">
              <div className="flex min-h-9 items-center">
                <span
                  className="flex size-[var(--chrome-row-height)] shrink-0 items-center justify-center"
                  aria-hidden
                >
                  <Folder className="size-4 shrink-0 text-link" aria-hidden />
                </span>
                <span className="flex min-w-0 flex-1 items-center break-all px-1 py-2">
                  {selected.source}
                </span>
              </div>
              <div className="flex min-h-9 items-center">
                <span
                  className="flex size-[var(--chrome-row-height)] shrink-0 items-center justify-center"
                  aria-hidden
                >
                  <Package className="size-4 shrink-0" aria-hidden />
                </span>
                <span className="flex min-w-0 flex-1 items-center break-all px-1 py-2">
                  {selected.dependencies}
                </span>
              </div>
              <div className="flex min-h-9 items-center">
                <span
                  className="flex size-[var(--chrome-row-height)] shrink-0 items-center justify-center"
                  aria-hidden
                >
                  <Link2 className="size-4 shrink-0" aria-hidden />
                </span>
                <span className="flex min-w-0 flex-1 items-center break-words px-1 py-2">
                  {selected.ui}
                </span>
              </div>
            </div>
          </div>
        </div>
        <fieldset className="min-w-0">
          <legend className="sr-only">Package manager</legend>
          <p
            aria-hidden
            className="px-3 pt-4 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground"
          >
            02 · Package manager
          </p>
          <div className="grid grid-cols-4 gap-1 px-3 pb-3">
            {packageManagers.map((option) => (
              <Button
                key={option.id}
                variant="ghost"
                size="default"
                data-site-segment
                aria-pressed={manager === option.id}
                className={cn(
                  "h-[var(--chrome-row-height)] min-w-0 cursor-pointer font-mono text-xs",
                  manager === option.id && "bg-primary/10 text-link",
                )}
                onClick={() => setManager(option.id)}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </fieldset>
        {quickStart ? (
          <div className="min-w-0">
            <p className="px-3 pt-4 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Prepare and inspect · {selected.label}
            </p>
            <div className="grid gap-2 p-3 text-sm">
              {layout === "single" ? (
                <p>
                  Use your existing TypeScript React app with a Base UI shadcn setup. Run the
                  commands from the app root. If starting from scratch, see{" "}
                  <a className="text-link underline" href="#single-application">
                    single application setup
                  </a>
                  .
                </p>
              ) : (
                <p>
                  Prepare the <code>features/field-kit</code> workspace, package-qualified aliases
                  and <code>./fields/text</code> export first. Run all subsequent commands inside
                  that package. See{" "}
                  <a className="text-link underline" href="#monorepo">
                    monorepo setup and exports
                  </a>
                  .
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                The example pins the tested CLI. Confirm the selected shadcn style uses Base UI
                rather than Radix, and preserve existing UI files.
              </p>
            </div>
            {layout === "monorepo" ? (
              <CodeViewer defaultWrap title="Enter the feature workspace" data-language="Shell">
                <code>cd features/field-kit</code>
              </CodeViewer>
            ) : null}
            <CodeViewer defaultWrap title="Inspect existing setup" data-language="Shell">
              <code>{getInfoCommand(manager, version)}</code>
            </CodeViewer>
          </div>
        ) : null}
        <div>
          <p className="px-3 pt-4 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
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
        {selectedItem ? (
          <div>
            <p className="px-3 pt-4 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              04 · Install this entry
            </p>
            <CodeViewer defaultWrap title="Preview changes" data-language="Shell">
              <code>{getInstallCommand(manager, selectedItem, version)} --dry-run</code>
            </CodeViewer>
            <CodeViewer defaultWrap title={`Install · ${selected.label}`} data-language="Shell">
              <code>{getInstallCommand(manager, selectedItem, version)}</code>
            </CodeViewer>
            <p className="px-3 pb-3 text-xs text-muted-foreground">
              Review the selected registry entry's dependencies and installation target before
              applying it.
            </p>
            {quickStart ? (
              <>
                <p className="border-t border-border px-3 pt-4 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  05 · Verify the installed control
                </p>
                <div className="grid gap-2 p-3 text-sm">
                  <p>
                    Use the direct plugin import; a partial install does not create the full Field
                    Kit index.
                  </p>
                  {layout === "monorepo" ? (
                    <p>
                      Add the Field Kit workspace as a dependency of the consuming app and ensure
                      its public text-field export resolves.
                    </p>
                  ) : (
                    <p>
                      If your alias points to src, use{" "}
                      <code>@/features/field-kit/fields/field-text</code> instead of the
                      project-root alias shown below.
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Run your project's TypeScript check and app build. In a monorepo, also typecheck
                    the feature package and review the workspace dependency tree.
                  </p>
                </div>
                <CodeViewer defaultWrap title="Import the installed field" data-language="TSX">
                  <code>
                    {layout === "single"
                      ? 'import { TextField } from "@/src/features/field-kit/fields/field-text";'
                      : 'import { TextField } from "@features/field-kit/fields/text";'}
                  </code>
                </CodeViewer>
                <p className="px-3 pb-3 text-xs">
                  <a className="text-link underline" href="/kits/field-kit/guide/basic-fields/text">
                    Open the text field for a complete runnable example and matching copy targets.
                  </a>
                </p>
              </>
            ) : null}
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
            <span
              className="flex size-[var(--chrome-row-height)] shrink-0 items-center justify-center"
              aria-hidden
            >
              <Bot className="size-4 text-link" />
            </span>
            <span className="flex min-w-0 flex-1 items-center px-1 text-sm font-medium">
              Optional agent guidance
            </span>
            <span
              className="flex size-[var(--chrome-row-height)] shrink-0 items-center justify-center"
              aria-hidden
            >
              <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
            </span>
          </summary>
          <div className="p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <FileCode className="size-4" aria-hidden /> Copy-ready prompt
              </span>
              <CopyButton text={guidance} label="Copy agent guidance" />
            </div>
            <pre
              className="max-h-72 overflow-y-auto whitespace-pre-wrap break-words bg-secondary/25 p-3 font-mono text-xs leading-relaxed"
              data-lenis-prevent-horizontal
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
