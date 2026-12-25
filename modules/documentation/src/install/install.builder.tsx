"use client";

import type { RegistryInstallLayout } from "@modules/registry";
import { Button } from "@packages/ui/components/button";
import { Checkbox } from "@packages/ui/components/checkbox";
import { Input } from "@packages/ui/components/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@packages/ui/components/tabs";
import { cn } from "@packages/ui/lib/utils";
import { ArrowRight, Folder, Layers3, PackageOpen, Terminal } from "lucide-react";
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
  kit: string;
  layout: RegistryInstallLayout;
};

export function ImportBuilder({ entries }: { entries: readonly PublishedEntry[] }) {
  const [layout, setLayout] = useState<InstallLayout>("single");
  const [manager, setManager] = useState<PackageManager>("pnpm");
  const [workspace, setWorkspace] = useState(".");
  const [source, setSource] = useState("src/features");
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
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
    full: availableEntries.find(
      (entry) => entry.kit === kit && entry.name.replace(/-workspace$/, "") === kit,
    ),
    children: filtered.filter(
      (entry) => entry.kit === kit && entry.name.replace(/-workspace$/, "") !== kit,
    ),
  }));
  const validSelection = availableEntries
    .filter((entry) => selected.includes(entry.name))
    .map((entry) => entry.name);
  const activeKit =
    layout === "monorepo"
      ? availableEntries.find((entry) => validSelection.includes(entry.name))?.kit
      : undefined;
  const output = getBuilderOutput({ manager, layout, workspace, source, selected: validSelection });
  const workspaceValid = Boolean(normalizeProjectDirectory(workspace));
  const sourceValid = Boolean(normalizeProjectDirectory(source));

  function toggleEntry(entry: PublishedEntry, checked: boolean, full: boolean) {
    if (checked && layout === "monorepo" && activeKit && activeKit !== entry.kit) return;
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
      const next = full
        ? current.filter(
            (name) =>
              !availableEntries.some((item) => item.kit === entry.kit && item.name === name),
          )
        : current;
      return [...new Set([...next, entry.name])];
    });
  }

  function entryRow(entry: PublishedEntry, full: boolean, included = false) {
    const disabled = Boolean(included || (activeKit && activeKit !== entry.kit));
    return (
      <label
        key={entry.name}
        htmlFor={`entry-${entry.name}`}
        className={cn(
          "flex items-start gap-3 p-3",
          disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:bg-hover-surface",
        )}
      >
        <Checkbox
          id={`entry-${entry.name}`}
          aria-label={full ? `${entry.title ?? entry.name} full kit` : (entry.title ?? entry.name)}
          checked={included || selected.includes(entry.name)}
          disabled={disabled}
          onCheckedChange={(checked) => toggleEntry(entry, checked, full)}
        />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium">
            {entry.title ?? entry.name}
            {full ? " · Full kit" : ""}
          </span>
          <span className="mt-1 block break-words text-xs text-muted-foreground">
            {entry.description ?? entry.name}
          </span>
        </span>
        {included ? <span className="shrink-0 text-xs text-muted-foreground">Included</span> : null}
      </label>
    );
  }

  function chooseLayout(value: InstallLayout) {
    if (value === layout) return;
    setLayout(value);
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
  }

  return (
    <div className="grid min-w-0 gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:gap-12">
      <div className="min-w-0 space-y-6">
        <section className="space-y-4 border-b pb-6" aria-labelledby="builder-project-heading">
          <div className="flex items-center justify-between gap-2">
            <h2 id="builder-project-heading" className="text-lg font-semibold">
              01 · Project configuration
            </h2>
            <Button type="button" variant="ghost" size="sm" onClick={reset}>
              Reset
            </Button>
          </div>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Project layout</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {(["single", "monorepo"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={layout === option}
                  onClick={() => chooseLayout(option)}
                  className={cn(
                    "flex min-w-0 items-start gap-3 rounded-lg border bg-secondary/65 p-3 text-left transition-colors hover:bg-hover-surface focus-visible:outline-2 focus-visible:outline-ring",
                    layout === option && "border-primary bg-secondary",
                  )}
                >
                  {option === "single" ? (
                    <Folder className="mt-0.5 size-4 shrink-0 text-link" aria-hidden />
                  ) : (
                    <Layers3 className="mt-0.5 size-4 shrink-0 text-link" aria-hidden />
                  )}
                  <span>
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
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Package manager</legend>
            <div className="flex flex-wrap gap-1 rounded-lg border bg-secondary p-1">
              {packageManagers.map((option) => (
                <Button
                  key={option.id}
                  type="button"
                  variant="ghost"
                  aria-pressed={manager === option.id}
                  onClick={() => setManager(option.id)}
                  className={cn(
                    "min-w-14 flex-1 font-mono text-xs",
                    manager === option.id && "bg-background ring-1 ring-border",
                  )}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </fieldset>
          <div className="space-y-2">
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
              className="font-mono"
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
          <div className="space-y-2">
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
              className="font-mono"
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
        <section className="space-y-3" aria-labelledby="builder-entries-heading">
          <div className="flex items-center justify-between gap-2">
            <h2 id="builder-entries-heading" className="text-lg font-semibold">
              02 · Published features
            </h2>
            <span className="font-mono text-xs text-muted-foreground">
              {validSelection.length} selected
            </span>
          </div>
          {entries.length ? (
            <>
              <label htmlFor="builder-entry-search" className="sr-only">
                Search registry entries
              </label>
              <Input
                id="builder-entry-search"
                placeholder="Search published entries…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              {layout === "monorepo" ? (
                <p className="text-xs text-muted-foreground">
                  Select one kit per feature workspace. Install the other kit separately to avoid
                  overwriting its public entry point.
                </p>
              ) : null}
              <div className="space-y-3">
                {groups.length ? (
                  groups.map(({ kit, full, children }) => (
                    <fieldset key={kit} className="min-w-0 rounded-lg border bg-background">
                      <legend className="ms-3 px-1 text-xs font-semibold text-muted-foreground">
                        {full?.title ?? kit}
                      </legend>
                      {full ? entryRow(full, true) : null}
                      {children.length ? (
                        <div className="ms-5 mb-2 border-s border-border">
                          <p className="px-3 pt-1 text-xs font-medium text-muted-foreground">
                            Subcomponents
                          </p>
                          {children.map((entry) =>
                            entryRow(entry, false, Boolean(full && selected.includes(full.name))),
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
        className="min-w-0 space-y-4 border-t pt-5 xl:border-t-0 xl:border-l xl:pt-0 xl:pl-8"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="builder-output-heading" className="text-lg font-semibold">
            03 · Installation output
          </h2>
          <span className="text-xs text-muted-foreground">
            {output?.install ? "Ready to preview" : "Setup only"}
          </span>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Review the generated commands or copy the setup prompt into your coding agent. This
          builder never modifies your repository.
        </p>
        {!output ? (
          <div role="status" className="rounded-lg border bg-secondary/70 p-4 text-sm">
            Enter valid project and source directories to generate commands.
          </div>
        ) : (
          <Tabs defaultValue="cli" className="min-w-0 gap-3">
            <TabsList aria-label="Output format" className="w-full justify-start sm:w-fit">
              <TabsTrigger value="cli">CLI commands</TabsTrigger>
              <TabsTrigger value="json">Registry config</TabsTrigger>
              <TabsTrigger value="agent">Agent prompt</TabsTrigger>
            </TabsList>
            <TabsContent value="cli" className="min-w-0">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Terminal className="size-4 text-link" aria-hidden />
                Run from the repository root
              </div>
              <CodeViewer title="Inspect the workspace" data-language="Shell">
                <code>{output.projectInfo}</code>
              </CodeViewer>
              <CodeViewer title="Register namespace" data-language="Shell">
                <code>{output.setup}</code>
              </CodeViewer>
              {output.preview && output.install ? (
                <>
                  <CodeViewer title="Preview before writing" data-language="Shell">
                    <code>{output.preview}</code>
                  </CodeViewer>
                  <CodeViewer title="Install selected entries" data-language="Shell">
                    <code>{output.install}</code>
                  </CodeViewer>
                  <p className="text-xs text-muted-foreground">
                    Apply only after reviewing the dry run, file targets and dependencies.
                  </p>
                </>
              ) : (
                <p className="text-xs text-muted-foreground">
                  The registry is not installed into your app by registering it; no feature install
                  command is generated until you select a published entry.
                </p>
              )}
              <div className="mt-4 flex justify-end">
                <CopyButton
                  label="Copy all commands"
                  text={[output.projectInfo, output.setup, output.preview, output.install]
                    .filter(Boolean)
                    .join("\n")}
                />
              </div>
            </TabsContent>
            <TabsContent value="json" className="min-w-0">
              <p className="text-sm text-muted-foreground">
                Merge this into the existing <code>components.json</code> in{" "}
                <code>{output.cwd}</code>. Do not replace your current configuration.
              </p>
              <CodeViewer title="components.json" data-language="JSON">
                <code>{getRegistryJson()}</code>
              </CodeViewer>
            </TabsContent>
            <TabsContent value="agent" className="min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium">Copy-ready implementation instructions</p>
                <CopyButton text={output.agent} label="Copy installation prompt" />
              </div>
              <pre
                className="mt-2 max-h-[32rem] overflow-auto whitespace-pre-wrap break-words rounded-lg border bg-secondary/70 p-4 font-mono text-xs leading-relaxed"
                data-lenis-prevent
              >
                {output.agent}
              </pre>
            </TabsContent>
          </Tabs>
        )}
      </section>
    </div>
  );
}
