"use client";

import {
  LayeredSurface,
  layeredSurfaceBody,
  layeredSurfaceHeader,
  layeredSurfaceHeaderBoundary,
  layeredSurfaceInner,
} from "@modules/website/catalog";
import { Button } from "@packages/ui/components/button";
import { cn } from "@packages/ui/lib/utils";
import { Bot, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CodeViewer } from "../code/index";
import { Step, Steps } from "../mdx/mdx.steps";
import {
  getAgentGuidance,
  getInfoCommand,
  getInstallCommand,
  getRegistryCommand,
  type InstallLayout,
  installLayouts,
  registryNamespace,
  testedShadcnVersion,
} from "./install.config";
import { ManagerSwitcher, useInstallPackageManager } from "./install.manager";
import { useSetupDisclosureHash } from "./install.setup-disclosures";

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
  useSetupDisclosureHash(quickStart);
  const [chosenLayout, setLayout] = useState<InstallLayout>("single");
  const layout = supportedLayout ?? chosenLayout;
  const [manager, setManager] = useInstallPackageManager();
  const selected = installLayouts[layout];
  const selectedItem =
    itemName ??
    (quickStart ? (layout === "single" ? "field-text" : "field-text-workspace") : undefined);
  const version = quickStart ? testedShadcnVersion : "latest";
  const command = getRegistryCommand(manager, version);
  const guidance = getAgentGuidance(manager, layout, selectedItem, version);
  const managerHeader = <ManagerSwitcher manager={manager} onChange={setManager} compact />;

  return (
    <section aria-label="Installation setup" className="my-6 min-w-0">
      <div className="min-w-0 [&>[data-slot=docs-steps]]:my-0 [&_[data-site-code-viewer]]:my-2 [&_[data-site-code-viewer]_pre]:p-3 max-sm:[&_[data-site-code-viewer]_pre]:text-xs max-sm:[&_[data-site-code-viewer]_pre]:leading-relaxed max-sm:[&_[data-slot=docs-step]>div+div]:pb-2">
        <Steps>
          <Step title="Project layout">
            <LayeredSurface className="my-2">
              <div className={cn(layeredSurfaceInner, layeredSurfaceBody)}>
                <div
                  className={cn("min-w-0 p-1", layeredSurfaceHeader, layeredSurfaceHeaderBoundary)}
                >
                  {layoutLinks ? (
                    <nav
                      aria-label="Installation layout"
                      className="grid w-full min-w-0 grid-cols-2 gap-1"
                    >
                      {(["single", "monorepo"] as const).map((value) => (
                        <Link
                          key={value}
                          href={layoutLinks[value]}
                          data-site-segment
                          aria-current={layout === value ? "page" : undefined}
                          className={cn(
                            "flex min-h-10 min-w-0 items-center justify-center rounded-md text-center text-sm font-medium transition-colors hover:bg-hover-surface focus-visible:outline-2 focus-visible:outline-ring lg:min-h-9",
                            layout === value && "bg-primary/10 text-link",
                          )}
                        >
                          {installLayouts[value].label}
                        </Link>
                      ))}
                    </nav>
                  ) : (
                    <fieldset className="grid w-full min-w-0 grid-cols-2 gap-1">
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
                            "min-h-10 min-w-0 lg:min-h-9",
                            layout === value && "bg-primary/10 text-link",
                          )}
                          onClick={() => setLayout(value)}
                        >
                          {installLayouts[value].label}
                        </Button>
                      ))}
                    </fieldset>
                  )}
                </div>
                <div className="min-w-0 space-y-2 p-3">
                  <p className="text-sm font-medium">{selected.context}</p>
                  <dl className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-start gap-x-2 gap-y-1 text-xs sm:grid-cols-2 sm:gap-2">
                    <div className="contents sm:block sm:min-w-0">
                      <dt className="text-muted-foreground">Source</dt>
                      <dd className="break-all font-mono">{selected.source}</dd>
                    </div>
                    <div className="contents sm:block sm:min-w-0">
                      <dt className="text-muted-foreground">Dependencies</dt>
                      <dd className="break-all font-mono">{selected.dependencies}</dd>
                    </div>
                    <div className="contents sm:col-span-2 sm:block sm:min-w-0">
                      <dt className="text-muted-foreground">UI aliases</dt>
                      <dd className="break-words">{selected.ui}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </LayeredSurface>
          </Step>
          <Step title="Package manager">
            <LayeredSurface className="my-2">
              <fieldset className={cn(layeredSurfaceInner, layeredSurfaceBody)}>
                <legend className="sr-only">Package manager</legend>
                <div className={cn("min-w-0 p-2", layeredSurfaceHeader)}>
                  <ManagerSwitcher manager={manager} onChange={setManager} />
                </div>
              </fieldset>
            </LayeredSurface>
          </Step>
          {quickStart ? (
            <Step title={`Prepare and inspect · ${selected.label}`}>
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
              {layout === "monorepo" ? (
                <CodeViewer defaultWrap title="Enter the feature workspace" data-language="Shell">
                  <code>cd features/field-kit</code>
                </CodeViewer>
              ) : null}
              <CodeViewer
                defaultWrap
                title="Inspect existing setup"
                data-language="Shell"
                headerActions={managerHeader}
              >
                <code>{getInfoCommand(manager, version)}</code>
              </CodeViewer>
            </Step>
          ) : null}
          <Step title="Registry namespace">
            <CodeViewer
              defaultWrap
              title={registryNamespace}
              data-language="Shell"
              headerActions={managerHeader}
            >
              <code>{command}</code>
            </CodeViewer>
            <p className="text-xs leading-relaxed text-muted-foreground">
              This registers the namespace only; it does not overwrite or install feature source.
            </p>
          </Step>
          {selectedItem ? (
            <Step title="Preview and install this entry">
              <CodeViewer
                defaultWrap
                title="Preview changes"
                data-language="Shell"
                headerActions={managerHeader}
              >
                <code>{getInstallCommand(manager, selectedItem, version)} --dry-run</code>
              </CodeViewer>
              <CodeViewer
                defaultWrap
                title={`Install · ${selected.label}`}
                data-language="Shell"
                headerActions={managerHeader}
              >
                <code>{getInstallCommand(manager, selectedItem, version)}</code>
              </CodeViewer>
              <p className="text-xs text-muted-foreground">
                Review the selected registry entry's dependencies and installation target before
                applying it.
              </p>
            </Step>
          ) : null}
          {quickStart ? (
            <Step title="Verify the installed control">
              <p>
                Use the direct plugin import; a partial install does not create the full Field Kit
                index.
              </p>
              {layout === "monorepo" ? (
                <p>
                  Add the Field Kit workspace as a dependency of the consuming app and ensure its
                  public text-field export resolves.
                </p>
              ) : (
                <p>
                  If your alias points to src, use{" "}
                  <code>@/features/field-kit/fields/field-text</code> instead of the project-root
                  alias shown below.
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                Run your project's TypeScript check and app build. In a monorepo, also typecheck the
                feature package and review the workspace dependency tree.
              </p>
              <CodeViewer defaultWrap title="Import the installed field" data-language="TSX">
                <code>
                  {layout === "single"
                    ? 'import { TextField } from "@/src/features/field-kit/fields/field-text";'
                    : 'import { TextField } from "@features/field-kit/fields/text";'}
                </code>
              </CodeViewer>
              <p className="text-xs">
                <a className="text-link underline" href="/kits/field-kit/guide/basic-fields/text">
                  Open the text field for a complete runnable example and matching copy targets.
                </a>
              </p>
            </Step>
          ) : null}
        </Steps>
        {!selectedItem ? (
          <div className="space-y-1 text-sm">
            <p className="font-medium">Choose a capability to install</p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              This panel registers the namespace. Select a published registry entry in the Import
              Builder or catalog to get its install command.
            </p>
          </div>
        ) : null}
      </div>
      <details className="group border-t border-border">
        <summary className="flex min-h-[var(--chrome-row-height)] cursor-pointer list-none items-center gap-2 px-3 transition-colors hover:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
          <Bot className="size-4 shrink-0 text-link" aria-hidden />
          <span className="min-w-0 flex-1 text-sm font-medium">Optional agent guidance</span>
          <ChevronDown
            className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
            aria-hidden
          />
        </summary>
        <div className="space-y-2 px-3 pb-3 sm:px-4 [&_[data-site-code-viewer]]:my-0 [&_[data-site-code-viewer]_pre]:p-3 max-sm:[&_[data-site-code-viewer]_pre]:text-xs max-sm:[&_[data-site-code-viewer]_pre]:leading-relaxed">
          <CodeViewer defaultWrap title="Copy-ready prompt" copyLabel="Copy agent guidance">
            <code>{guidance}</code>
          </CodeViewer>
          <p className="text-xs text-muted-foreground">
            Use this as a prompt or add it to your own agent instructions. No files are written
            automatically.
          </p>
        </div>
      </details>
    </section>
  );
}
