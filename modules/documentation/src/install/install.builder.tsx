"use client";

import type { RegistryInstallLayout, RegistryItemRole } from "@modules/registry";
import { Button } from "@packages/ui/components/button";
import { Checkbox } from "@packages/ui/components/checkbox";
import { Input } from "@packages/ui/components/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@packages/ui/components/tabs";
import { cn } from "@packages/ui/lib/utils";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Folder,
  Layers3,
  PackageOpen,
  RotateCcw,
  Search,
  Terminal,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CodeViewer, CopyButton } from "../code/index";
import {
  getBuilderOutput,
  getRegistryJson,
  type InstallLayout,
  installLayouts,
  normalizeProjectDirectory,
  type PackageManager,
  packageManagers,
} from "./install.config";

type PublishedEntry = {
  name: string;
  title?: string;
  description?: string;
  type: string;
  role: RegistryItemRole;
  includedDependencies: readonly string[];
  targetDirectories: readonly string[];
  kit: string;
  layout: RegistryInstallLayout;
  workspacePrerequisites?: readonly string[];
};

export function ImportBuilder({ entries }: { entries: readonly PublishedEntry[] }) {
  const [layout, setLayout] = useState<InstallLayout>("single");
  const [manager, setManager] = useState<PackageManager>("pnpm");
  const [workspace, setWorkspace] = useState(".");
  const [source, setSource] = useState("src/features");
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [lastActiveEntry, setLastActiveEntry] = useState<string>();
  const availableEntries = entries.filter(
    (entry) => entry.layout === "both" || entry.layout === layout,
  );
  const filtered = availableEntries.filter((entry) =>
    `${entry.title ?? entry.name} ${entry.description ?? ""} ${entry.name}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  const groups = [...new Set(filtered.map((entry) => entry.kit))].map((kit) => ({
    kit,
    full: availableEntries.find((entry) => entry.kit === kit && entry.role === "kit"),
    children: filtered.filter((entry) => entry.kit === kit && entry.role !== "kit"),
  }));
  const validSelection = availableEntries
    .filter((entry) => selected.includes(entry.name))
    .map((entry) => entry.name);
  const activeKit =
    layout === "monorepo"
      ? availableEntries.find((entry) => validSelection.includes(entry.name))?.kit
      : undefined;
  const included = new Set(
    availableEntries
      .filter((entry) => validSelection.includes(entry.name))
      .flatMap((entry) => entry.includedDependencies),
  );
  const prerequisites = [
    ...new Set(
      availableEntries
        .filter((entry) => validSelection.includes(entry.name) || included.has(entry.name))
        .flatMap((entry) => entry.workspacePrerequisites ?? []),
    ),
  ];
  const targetDirectories = [
    ...new Set(
      availableEntries
        .filter((entry) => validSelection.includes(entry.name) || included.has(entry.name))
        .flatMap((entry) => entry.targetDirectories),
    ),
  ].sort();
  const visibleEntries = groups.flatMap(({ full, children }) =>
    full ? [full, ...children] : children,
  );
  const returnableEntries = visibleEntries.filter(
    (entry) =>
      (!included.has(entry.name) || selected.includes(entry.name)) &&
      (!activeKit || activeKit === entry.kit),
  );
  const returnEntry =
    returnableEntries.find((entry) => entry.name === lastActiveEntry) ??
    returnableEntries.find((entry) => validSelection.includes(entry.name));
  const returnHref = returnEntry
    ? `#builder-selection-${returnEntry.name}`
    : "#builder-entries-heading";
  const output = getBuilderOutput({ manager, layout, workspace, source, selected: validSelection });
  const workspaceValid = Boolean(normalizeProjectDirectory(workspace));
  const sourceValid = Boolean(normalizeProjectDirectory(source));

  function toggleEntry(entry: PublishedEntry, checked: boolean) {
    if (checked && layout === "monorepo" && activeKit && activeKit !== entry.kit) return;
    setLastActiveEntry(entry.name);
    if (
      checked &&
      layout === "monorepo" &&
      !activeKit &&
      (!workspace || entries.some((item) => workspace === `features/${item.kit}`))
    ) {
      setWorkspace(`features/${entry.kit}`);
    }
    setSelected((current) => {
      if (!checked) return current.filter((name) => name !== entry.name);
      // Install only selected roots; their declared dependencies are included by shadcn.
      const next = current.filter((name) => !entry.includedDependencies.includes(name));
      return [...new Set([...next, entry.name])];
    });
  }

  function entryRow(entry: PublishedEntry, bundled = false) {
    const isIncluded = included.has(entry.name) && !selected.includes(entry.name);
    const full = entry.role === "kit";
    const roleLabel = full
      ? "Full kit"
      : entry.role === "core"
        ? "Shared core"
        : entry.role === "block"
          ? "Block"
          : bundled
            ? "Bundled plugin"
            : "Optional plugin";
    const disabled = Boolean(isIncluded || (activeKit && activeKit !== entry.kit));
    return (
      <label
        key={entry.name}
        htmlFor={`entry-${entry.name}`}
        className={cn(
          "flex min-h-[4.5rem] items-stretch border-b border-border transition-colors last:border-b-0",
          disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:bg-hover-surface",
        )}
      >
        <span className="chrome-icon-cell size-18 border-e border-border">
          <Checkbox
            id={`entry-${entry.name}`}
            aria-label={
              full ? `${entry.title ?? entry.name} full kit` : (entry.title ?? entry.name)
            }
            // Base UI's id is assigned to the hidden form input. Give the visible
            // focusable checkbox its own native fragment target.
            render={(props) => <span {...props} id={`builder-selection-${entry.name}`} />}
            className="max-xl:scroll-mt-[calc(var(--chrome-row-height)*3)]"
            onFocus={() => setLastActiveEntry(entry.name)}
            checked={isIncluded || selected.includes(entry.name)}
            disabled={disabled}
            onCheckedChange={(checked) => toggleEntry(entry, checked)}
          />
        </span>
        <span className="min-w-0 flex-1 px-3 py-2">
          <span className="block text-sm font-medium">
            {entry.title ?? entry.name}
            {` · ${roleLabel}`}
          </span>
          <span className="mt-1 block break-words text-xs text-muted-foreground">
            {entry.description ?? entry.name}
          </span>
        </span>
        {isIncluded ? (
          <span className="shrink-0 pe-3 pt-3 text-xs text-muted-foreground">Included</span>
        ) : null}
      </label>
    );
  }

  function chooseLayout(value: InstallLayout) {
    if (value === layout) return;
    setLayout(value);
    setLastActiveEntry(undefined);
    setSelected((current) =>
      current.filter((name) =>
        entries.some(
          (entry) => entry.name === name && (entry.layout === "both" || entry.layout === value),
        ),
      ),
    );
    setWorkspace(value === "single" ? "." : "");
    setSource(value === "single" ? "src/features" : "src");
  }
  function reset() {
    setLayout("single");
    setManager("pnpm");
    setWorkspace(".");
    setSource("src/features");
    setSelected([]);
    setQuery("");
    setLastActiveEntry(undefined);
  }

  return (
    <div className="grid min-w-0 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <div className="min-w-0">
        <section className="border-b border-border" aria-labelledby="builder-project-heading">
          <div className="flex h-[var(--chrome-row-height)] items-center border-b border-border bg-secondary/35">
            <span className="chrome-icon-cell border-e border-border" aria-hidden>
              <Layers3 className="size-4 text-link" />
            </span>
            <h2 id="builder-project-heading" className="min-w-0 flex-1 px-3 font-semibold text-sm">
              01 · Project configuration
            </h2>
            <div className="chrome-icon-cell border-s border-border">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Reset builder"
                title="Reset builder"
                onClick={reset}
              >
                <RotateCcw />
              </Button>
            </div>
          </div>
          <fieldset className="min-w-0 border-b border-border">
            <legend className="sr-only">Project layout</legend>
            <p
              aria-hidden
              className="border-b border-border bg-secondary/20 px-3 py-3 text-sm font-medium"
            >
              Project layout
            </p>
            <div className="grid divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              {(["single", "monorepo"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={layout === option}
                  onClick={() => chooseLayout(option)}
                  className={cn(
                    "flex min-h-20 min-w-0 cursor-pointer items-stretch text-start transition-colors hover:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                    layout === option && "bg-primary/10 text-link",
                  )}
                >
                  <span className="chrome-icon-cell size-20 border-e border-border" aria-hidden>
                    {option === "single" ? (
                      <Folder className="size-5 text-link" />
                    ) : (
                      <Layers3 className="size-5 text-link" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1 px-3 py-3">
                    <span className="block text-sm font-medium">
                      {installLayouts[option].label}
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                      {option === "single"
                        ? "Source inside an existing app."
                        : "A dedicated feature workspace."}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="min-w-0 border-b border-border">
            <legend className="sr-only">Package manager</legend>
            <p
              aria-hidden
              className="border-b border-border bg-secondary/20 px-3 py-3 text-sm font-medium"
            >
              Package manager
            </p>
            <div className="grid grid-cols-4 divide-x divide-border">
              {packageManagers.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={manager === option.id}
                  onClick={() => setManager(option.id)}
                  className={cn(
                    "h-[var(--chrome-row-height)] min-w-0 cursor-pointer font-mono text-xs transition-colors hover:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                    manager === option.id && "bg-primary/10 font-semibold text-link",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="space-y-2 border-b border-border px-3 py-4">
            <label htmlFor="builder-workspace" className="text-sm font-medium">
              Target workspace directory
            </label>
            <Input
              id="builder-workspace"
              value={workspace}
              placeholder={layout === "monorepo" ? "features/your-feature" : "."}
              onChange={(event) => setWorkspace(event.target.value)}
              aria-invalid={!workspaceValid}
              aria-describedby="builder-workspace-help"
              autoComplete="off"
              className="h-9 font-mono"
            />
            <p
              id="builder-workspace-help"
              className={cn("text-xs text-muted-foreground", !workspaceValid && "text-destructive")}
            >
              {workspaceValid
                ? "Relative to the terminal's repository root; the CLI receives this as --cwd."
                : "Enter a project-relative directory (for example apps/web or features/my-feature)."}
            </p>
          </div>
          <div className="space-y-2 px-3 py-4">
            <label htmlFor="builder-source" className="text-sm font-medium">
              Intended source directory
            </label>
            <Input
              id="builder-source"
              value={source}
              onChange={(event) => setSource(event.target.value)}
              aria-invalid={!sourceValid}
              aria-describedby="builder-source-help"
              autoComplete="off"
              className="h-9 font-mono"
            />
            <p
              id="builder-source-help"
              className={cn("text-xs text-muted-foreground", !sourceValid && "text-destructive")}
            >
              {sourceValid
                ? "Relative to the selected workspace. Used in guidance; actual file targets are declared by each entry."
                : "Use a safe project-relative directory."}
            </p>
          </div>
        </section>
        <div
          aria-hidden
          className="h-[var(--chrome-row-height)] border-b border-border bg-secondary/45"
        />
        <section aria-labelledby="builder-entries-heading">
          <div className="sticky top-[var(--site-header-height)] z-10 flex min-h-[var(--chrome-row-height)] flex-wrap items-center border-b border-border bg-background xl:static xl:flex-nowrap xl:bg-secondary/35">
            <span className="chrome-icon-cell border-e border-border" aria-hidden>
              <PackageOpen className="size-4 text-link" />
            </span>
            <h2
              id="builder-entries-heading"
              tabIndex={-1}
              className="min-w-0 flex-1 px-3 py-2 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            >
              02 · Published kits and plugins
            </h2>
            <div className="flex w-full items-center justify-between gap-2 border-t border-border px-3 py-2 xl:h-[var(--chrome-row-height)] xl:w-auto xl:border-s xl:border-t-0">
              <span aria-live="polite" className="font-mono text-xs text-muted-foreground">
                {validSelection.length} selected
              </span>
              <a
                href="#builder-output-heading"
                className="inline-flex min-h-8 items-center gap-1 rounded-sm px-2 text-sm font-medium text-link hover:bg-hover-surface focus-visible:outline-2 focus-visible:outline-ring xl:hidden"
              >
                View output <ArrowDown className="size-3.5" aria-hidden />
              </a>
            </div>
          </div>
          {entries.length ? (
            <>
              <label htmlFor="builder-entry-search" className="sr-only">
                Search registry entries
              </label>
              <div className="flex h-[var(--chrome-row-height)] items-center border-b border-border">
                <span className="chrome-icon-cell border-e border-border" aria-hidden>
                  <Search className="size-4 text-muted-foreground" />
                </span>
                <Input
                  className="h-full flex-1 rounded-none border-0 bg-transparent px-3 shadow-none"
                  id="builder-entry-search"
                  placeholder="Search published entries…"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
              {layout === "monorepo" ? (
                <p className="border-b border-border bg-secondary/20 px-3 py-3 text-xs text-muted-foreground">
                  Select one kit per feature workspace. Add its plugins independently or choose the
                  full kit. Install cross-kit prerequisites in their own workspaces.
                </p>
              ) : null}
              <div>
                {groups.length ? (
                  groups.map(({ kit, full, children }) => (
                    <fieldset key={kit} className="min-w-0 border-b border-border bg-background">
                      <legend className="sr-only">
                        {full?.title ?? (kit === "blocks" ? "Blocks" : kit)}
                      </legend>
                      <div
                        aria-hidden
                        className="flex h-[var(--chrome-row-height)] items-center border-b border-border bg-secondary/20"
                      >
                        <span className="chrome-icon-cell border-e border-border">
                          <PackageOpen className="size-4 text-link" />
                        </span>
                        <span className="px-3 text-sm font-semibold">
                          {full?.title ?? (kit === "blocks" ? "Blocks" : kit)}
                        </span>
                      </div>
                      {full ? entryRow(full) : null}
                      {children.length ? (
                        <div className="ms-6 border-s border-border">
                          <p className="border-y border-border bg-secondary/20 px-3 py-2 text-xs font-medium text-muted-foreground">
                            {kit === "blocks" ? "Installable blocks" : "Shared core and plugins"}
                          </p>
                          {children.map((entry) =>
                            entryRow(
                              entry,
                              Boolean(full?.includedDependencies.includes(entry.name)),
                            ),
                          )}
                        </div>
                      ) : null}
                    </fieldset>
                  ))
                ) : (
                  <p className="p-4 text-sm text-muted-foreground">
                    No matching registry entries for this project layout.
                  </p>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-start gap-3 rounded-lg border border-dashed p-4">
              <PackageOpen className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden />
              <div>
                <p className="text-sm font-medium">No kits published yet</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  You can prepare your installation environment now. Only entries from the real
                  registry will be selectable here.
                </p>
                <Link
                  href="/kits"
                  className="mt-2 inline-flex items-center gap-1 text-xs text-link hover:bg-hover-surface hover:underline"
                >
                  Explore the registry <ArrowRight className="size-3" aria-hidden />
                </Link>
              </div>
            </div>
          )}
        </section>
      </div>
      <section
        aria-labelledby="builder-output-heading"
        className="min-w-0 border-t border-border xl:border-s xl:border-t-0"
      >
        <div className="xl:sticky xl:top-[var(--site-header-height)] xl:max-h-[calc(100dvh-var(--site-header-height))] xl:overflow-y-auto">
          <div className="flex h-[var(--chrome-row-height)] items-center border-b border-border bg-secondary/35">
            <span className="chrome-icon-cell border-e border-border" aria-hidden>
              <Terminal className="size-4 text-link" />
            </span>
            <h2
              id="builder-output-heading"
              tabIndex={-1}
              className="min-w-0 flex-1 px-3 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            >
              03 · Installation output
            </h2>
            <span className="flex h-full shrink-0 items-center border-s border-border px-3 text-xs text-muted-foreground">
              {output?.install ? "Ready to preview" : "Setup only"}
            </span>
          </div>
          <div className="space-y-2 border-b border-border px-3 py-4 text-sm leading-relaxed text-muted-foreground">
            <p>
              Review the generated commands or copy the setup prompt into your coding agent. This
              builder never modifies your repository.
            </p>
            <a
              href={returnHref}
              className="inline-flex min-h-8 items-center gap-1 rounded-sm px-2 text-sm font-medium text-link hover:bg-hover-surface focus-visible:outline-2 focus-visible:outline-ring xl:hidden"
            >
              <ArrowUp className="size-3.5" aria-hidden />
              Return to selection
            </a>
          </div>
          {output ? (
            <dl className="grid min-w-0 gap-3 border-b border-border px-3 py-4 text-sm">
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Layout and target workspace (--cwd)
                </dt>
                <dd className="mt-1 break-words font-medium">
                  {installLayouts[layout].label} · <code className="break-all">{output.cwd}</code>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Intended source (guidance only)
                </dt>
                <dd className="mt-1 break-all font-mono text-xs">{output.sourceDirectory}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Registry-declared Feature Kit directories
                </dt>
                <dd className="mt-1">
                  {targetDirectories.length ? (
                    <ul className="space-y-1 font-mono text-xs">
                      {targetDirectories.map((directory) => (
                        <li key={directory} className="break-all">
                          {output.cwd === "."
                            ? directory
                            : directory === "."
                              ? output.cwd
                              : `${output.cwd}/${directory}`}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      No entries selected; no Feature Kit source targets.
                    </p>
                  )}
                </dd>
                <p className="mt-2 text-xs text-muted-foreground">
                  Paths are relative to the repository root and include declared Feature Kit
                  dependencies. Native UI primitive paths depend on your shadcn aliases; review the
                  CLI dry run for all resolved files.
                </p>
              </div>
            </dl>
          ) : null}
          {prerequisites.length > 0 && (
            <div role="note" className="border-b border-border bg-secondary/25 px-3 py-3 text-xs">
              Install and expose these separate workspace packages first: {prerequisites.join(", ")}
              . See the item documentation for the exact package exports. Do not copy an existing
              kit into another workspace.
            </div>
          )}
          {!output ? (
            <div role="status" className="border-b border-border bg-secondary/35 p-4 text-sm">
              Enter valid project and source directories to generate commands.
            </div>
          ) : (
            <Tabs defaultValue="cli" className="min-w-0 gap-0">
              <TabsList
                aria-label="Output format"
                className="grid h-[var(--chrome-row-height)] w-full grid-cols-3 gap-0 group-data-horizontal/tabs:h-[var(--chrome-row-height)] divide-x divide-border rounded-none border-b border-border bg-background p-0"
              >
                <TabsTrigger
                  value="cli"
                  className="h-full cursor-pointer rounded-none border-0 hover:bg-hover-surface data-active:bg-primary/10 data-active:text-link dark:data-active:bg-primary/10 dark:data-active:text-link"
                >
                  CLI commands
                </TabsTrigger>
                <TabsTrigger
                  value="json"
                  className="h-full cursor-pointer rounded-none border-0 hover:bg-hover-surface data-active:bg-primary/10 data-active:text-link dark:data-active:bg-primary/10 dark:data-active:text-link"
                >
                  Registry config
                </TabsTrigger>
                <TabsTrigger
                  value="agent"
                  className="h-full cursor-pointer rounded-none border-0 hover:bg-hover-surface data-active:bg-primary/10 data-active:text-link dark:data-active:bg-primary/10 dark:data-active:text-link"
                >
                  Agent prompt
                </TabsTrigger>
              </TabsList>
              <TabsContent
                value="cli"
                className="min-w-0 [&_figure]:my-0 [&_figure]:rounded-none [&_figure]:border-x-0 [&_figure]:border-t-0"
              >
                <div className="flex h-[var(--chrome-row-height)] items-center gap-2 border-b border-border px-3 text-sm font-medium">
                  <Terminal className="size-4 text-link" aria-hidden />
                  Run from the repository root
                </div>
                <CodeViewer defaultWrap title="Inspect the workspace" data-language="Shell">
                  <code>{output.projectInfo}</code>
                </CodeViewer>
                <CodeViewer defaultWrap title="Register namespace" data-language="Shell">
                  <code>{output.setup}</code>
                </CodeViewer>
                {output.preview && output.install ? (
                  <>
                    <CodeViewer defaultWrap title="Preview before writing" data-language="Shell">
                      <code>{output.preview}</code>
                    </CodeViewer>
                    <CodeViewer defaultWrap title="Install selected entries" data-language="Shell">
                      <code>{output.install}</code>
                    </CodeViewer>
                    <p className="border-b border-border px-3 py-3 text-xs text-muted-foreground">
                      Apply only after reviewing the dry run, file targets and dependencies.
                    </p>
                  </>
                ) : (
                  <p className="border-b border-border px-3 py-3 text-xs text-muted-foreground">
                    The registry is not installed into your app by registering it; no feature
                    install command is generated until you select a published entry.
                  </p>
                )}
                <div className="flex h-[var(--chrome-row-height)] items-center justify-end border-b border-border px-3">
                  <CopyButton
                    label="Copy all commands"
                    displayLabel="Copy all commands"
                    text={[output.projectInfo, output.setup, output.preview, output.install]
                      .filter(Boolean)
                      .join("\n")}
                  />
                </div>
              </TabsContent>
              <TabsContent
                value="json"
                className="min-w-0 [&_figure]:my-0 [&_figure]:rounded-none [&_figure]:border-x-0 [&_figure]:border-t-0"
              >
                <p className="border-b border-border px-3 py-3 text-sm text-muted-foreground">
                  Merge this into the existing <code>components.json</code> in{" "}
                  <code>{output.cwd}</code>. Do not replace your current configuration.
                </p>
                <CodeViewer defaultWrap title="components.json" data-language="JSON">
                  <code>{getRegistryJson()}</code>
                </CodeViewer>
              </TabsContent>
              <TabsContent value="agent" className="min-w-0">
                <div className="flex min-h-[var(--chrome-row-height)] items-center justify-between gap-2 border-b border-border px-3">
                  <p className="text-sm font-medium">Copy-ready implementation instructions</p>
                  <CopyButton
                    text={
                      output.agent +
                      (prerequisites.length
                        ? `\nWorkspace prerequisites: ${prerequisites.join(", ")}. Install them separately and expose the documented exports before installing this item.`
                        : "")
                    }
                    label="Copy installation prompt"
                    displayLabel="Copy prompt"
                  />
                </div>
                <pre
                  className="max-h-[32rem] overflow-auto whitespace-pre-wrap break-words border-b border-border bg-secondary/20 p-4 font-mono text-xs leading-relaxed"
                  data-lenis-prevent
                >
                  {output.agent +
                    (prerequisites.length
                      ? `\nWorkspace prerequisites: ${prerequisites.join(", ")}. Install them separately and expose the documented exports before installing this item.`
                      : "")}
                </pre>
              </TabsContent>
            </Tabs>
          )}
        </div>
      </section>
    </div>
  );
}
