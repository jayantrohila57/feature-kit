"use client";

import type { RegistryInstallLayout, RegistryItemRole } from "@modules/registry";
import {
  LayeredSurface,
  layeredSurfaceBody,
  layeredSurfaceHeader,
  layeredSurfaceHeaderBoundary,
  layeredSurfaceInner,
} from "@modules/website/catalog";
import { Button } from "@packages/ui/components/button";
import { Checkbox } from "@packages/ui/components/checkbox";
import { Input } from "@packages/ui/components/input";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@packages/ui/components/popover";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@packages/ui/components/tabs";
import { cn } from "@packages/ui/lib/utils";
import {
  ArrowRight,
  ArrowUp,
  ChevronDown,
  Info,
  Layers3,
  PackageOpen,
  RotateCcw,
  Terminal,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CodeViewer, CopyButton } from "../code/index";
import { StepMarker } from "../mdx/mdx.steps";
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

// The short registry-config panel must not collapse the document beneath a
// visible format tab. Reserve only the remaining viewport below the sticky chrome;
// the real command content may grow and remains naturally scrollable.
const builderOutputPanelClass =
  "min-w-0 min-h-[calc(100dvh-var(--site-header-height)-var(--docs-bar-height)*2-var(--chrome-row-height))] lg:min-h-[calc(100dvh-var(--site-header-height)-var(--docs-bar-height)-var(--chrome-row-height))]";
const builderChoiceClass =
  "group/builder-choice flex min-h-11 min-w-0 items-stretch gap-2 pe-3 transition-colors";
const builderChoiceControlClass = "flex w-6 shrink-0 items-center justify-center";
const builderChoiceTitleClass = "block text-[13px] leading-[1.35] font-medium";
function BuilderChoiceInfo({
  id,
  title,
  description,
}: {
  id: string;
  title: string;
  description: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <span id={id} className="sr-only">
        {description}
      </span>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          openOnHover
          delay={150}
          closeDelay={100}
          aria-label={`About ${title}`}
          onFocus={(event) => {
            if (event.currentTarget.matches(":focus-visible")) setOpen(true);
          }}
          onBlur={() => setOpen(false)}
          className="inline-flex size-8 shrink-0 self-center cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-hover-surface hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring transition-opacity [@media(hover:hover)_and_(pointer:fine)]:opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover/builder-choice:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:group-focus-within/builder-choice:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:data-[popup-open]:opacity-100"
        >
          <Info className="size-3.5" aria-hidden />
        </PopoverTrigger>
        <PopoverContent
          layered
          side="top"
          initialFocus={false}
          finalFocus={false}
          className="w-fit max-w-[min(18rem,calc(100vw-2rem))] text-xs"
          layeredContentClassName="gap-1 p-3"
        >
          <PopoverTitle className="sr-only">{title}</PopoverTitle>
          <PopoverDescription className="text-foreground leading-relaxed">
            {description}
          </PopoverDescription>
        </PopoverContent>
      </Popover>
    </>
  );
}
// Stable capability groups are presentation-only: registry item names and install
// dependencies remain exactly as published. Unknown entries are never discarded.
const builderCapabilities = [
  {
    id: "foundation",
    title: "Core and configuration",
    entries: ["field-kit-core", "field-kit-config", "form-kit-config", "form-kit-layout"],
  },
  {
    id: "text",
    title: "Text and formatted input",
    entries: ["field-text", "field-textarea", "field-password", "field-slug", "field-code"],
  },
  {
    id: "numeric",
    title: "Numbers and ranges",
    entries: ["field-number", "field-decimal", "field-currency", "field-range"],
  },
  {
    id: "checkbox",
    title: "Checkboxes",
    entries: ["field-checkbox", "field-checkbox-group"],
  },
  {
    id: "selection",
    title: "Selection",
    entries: ["field-select", "field-searchable-select", "field-radio"],
  },
  {
    id: "switches",
    title: "Switches and toggles",
    entries: ["field-switch", "field-toggle-group"],
  },
  {
    id: "dates",
    title: "Dates and periods",
    entries: ["field-date-time", "field-date-range", "field-quarter"],
  },
  {
    id: "color",
    title: "Color",
    entries: ["field-color-palette"],
  },
] as const;
function groupCapabilities(entries: readonly PublishedEntry[]) {
  const groups = new Map<string, { id: string; title: string; entries: PublishedEntry[] }>();
  for (const entry of entries) {
    const name = entry.name.replace(/-workspace$/, "");
    const capability = builderCapabilities.find((group) =>
      group.entries.some((item) => item === name),
    );
    const fallback =
      entry.role === "core"
        ? { id: "foundation", title: "Core and configuration" }
        : entry.role === "block"
          ? { id: "compositions", title: "Compositions" }
          : { id: "other", title: "Other capabilities" };
    const { id, title } = capability ?? fallback;
    const group = groups.get(id) ?? { id, title, entries: [] };
    group.entries.push(entry);
    groups.set(id, group);
  }
  const order = [...builderCapabilities.map((group) => group.id), "compositions", "other"];
  return [...groups.values()].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
}

export function ImportBuilder({ entries }: { entries: readonly PublishedEntry[] }) {
  const [layout, setLayout] = useState<InstallLayout>("single");
  const [manager, setManager] = useState<PackageManager>("pnpm");
  const [workspace, setWorkspace] = useState(".");
  const [source, setSource] = useState("src/features");
  const [selected, setSelected] = useState<string[]>([]);
  const [scopes, setScopes] = useState<string[]>([]);
  const [collapsedGroups, setCollapsedGroups] = useState<string[]>([]);
  const [lastActiveEntry, setLastActiveEntry] = useState<string>();
  const fragmentInitialized = useRef(false);
  const [pendingFragment, setPendingFragment] = useState<{ hash: string; target: string }>();
  useEffect(() => {
    function revealSelectionFragment() {
      const hash = window.location.hash;
      if (!hash.startsWith("#builder-selection-")) return;
      const requested = entries.find((entry) => `#builder-selection-${entry.name}` === hash);
      if (!requested) return;
      const visible = document.getElementById(hash.slice(1));
      if (visible?.getClientRects().length) return;

      let target = requested;
      if (requested.layout !== "both" && requested.layout !== layout) {
        // A bookmark can reveal its requested workspace variant, but must never
        // discard already selected roots from another active layout.
        if (selected.length) {
          const sameCapability = requested.name.replace(/-workspace$/, "");
          const equivalent = entries.find(
            (entry) =>
              entry.name.replace(/-workspace$/, "") === sameCapability &&
              (entry.layout === "both" || entry.layout === layout),
          );
          if (!equivalent) {
            setPendingFragment({ hash, target: "builder-plugins-heading" });
            return;
          }
          target = equivalent;
        } else {
          setLayout(requested.layout);
          setWorkspace(requested.layout === "single" ? "." : "");
          setSource(requested.layout === "single" ? "src/features" : "src");
        }
      }
      setScopes((current) => (current.includes(target.kit) ? current : [...current, target.kit]));
      setCollapsedGroups((current) =>
        current.includes(target.kit) ? current.filter((kit) => kit !== target.kit) : current,
      );
      setPendingFragment({ hash, target: `builder-selection-${target.name}` });
    }

    if (!fragmentInitialized.current) {
      fragmentInitialized.current = true;
      revealSelectionFragment();
    }
    window.addEventListener("hashchange", revealSelectionFragment);
    window.addEventListener("popstate", revealSelectionFragment);
    return () => {
      window.removeEventListener("hashchange", revealSelectionFragment);
      window.removeEventListener("popstate", revealSelectionFragment);
    };
  }, [entries, layout, selected.length]);

  useEffect(() => {
    if (!pendingFragment) return;
    const frame = requestAnimationFrame(() => {
      if (window.location.hash !== pendingFragment.hash) return;
      const target = document.getElementById(pendingFragment.target);
      if (!target?.getClientRects().length) return;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "start", behavior: "instant" });
      setPendingFragment(undefined);
    });
    return () => cancelAnimationFrame(frame);
  }, [pendingFragment]);

  const availableEntries = entries.filter(
    (entry) => entry.layout === "both" || entry.layout === layout,
  );
  const kitScopes = [...new Set(availableEntries.map((entry) => entry.kit))].map((kit) => ({
    kit,
    full: availableEntries.find((entry) => entry.kit === kit && entry.role === "kit"),
    count: availableEntries.filter((entry) => entry.kit === kit && entry.role !== "kit").length,
  }));
  const filtered = availableEntries.filter((entry) => scopes.includes(entry.kit));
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
    : scopes.length
      ? "#builder-plugins-heading"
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

  function entryRow(entry: PublishedEntry) {
    const isIncluded = included.has(entry.name) && !selected.includes(entry.name);
    const full = entry.role === "kit";
    const disabled = Boolean(isIncluded || (activeKit && activeKit !== entry.kit));
    return (
      <div
        key={entry.name}
        data-builder-choice
        className={cn(
          builderChoiceClass,
          disabled ? "cursor-not-allowed" : "cursor-pointer hover:bg-hover-surface",
        )}
      >
        <label
          htmlFor={`entry-${entry.name}`}
          className="flex min-h-11 min-w-0 flex-1 items-center gap-2 ps-3 py-1.5"
        >
          <span className={builderChoiceControlClass}>
            <Checkbox
              id={`entry-${entry.name}`}
              aria-describedby={`builder-info-${entry.name}`}
              aria-label={
                full ? `${entry.title ?? entry.name} full kit` : (entry.title ?? entry.name)
              }
              // Base UI's id is assigned to the hidden form input. Give the visible
              // focusable checkbox its own native fragment target.
              render={(props) => <span {...props} id={`builder-selection-${entry.name}`} />}
              className="scroll-mt-[calc(var(--chrome-row-height)*3)]"
              onFocus={() => setLastActiveEntry(entry.name)}
              checked={isIncluded || selected.includes(entry.name)}
              disabled={disabled}
              onCheckedChange={(checked) => toggleEntry(entry, checked)}
            />
          </span>
          <span className="min-w-0 flex-1">
            <span className={builderChoiceTitleClass}>
              {full ? "Install full kit" : (entry.title ?? entry.name)}
            </span>
          </span>
          {isIncluded ? (
            <span className="shrink-0 text-xs text-muted-foreground">Included</span>
          ) : null}
        </label>
        <BuilderChoiceInfo
          id={`builder-info-${entry.name}`}
          title={full ? `${entry.title ?? entry.name} full kit` : (entry.title ?? entry.name)}
          description={entry.description ?? entry.name}
        />
      </div>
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
    // Reset explicitly removes selected plugin targets. Clear an obsolete
    // fragment without triggering a new scroll or adding a history entry.
    if (window.location.hash.startsWith("#builder-selection-")) {
      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname + window.location.search,
      );
    }
    setLayout("single");
    setManager("pnpm");
    setWorkspace(".");
    setSource("src/features");
    setSelected([]);
    setScopes([]);
    setCollapsedGroups([]);
    setLastActiveEntry(undefined);
  }

  return (
    <div className="min-w-0 px-4 py-5 sm:px-6 sm:py-6 lg:ps-[var(--nav-item-inline)]">
      <div data-step-sequence data-builder-steps className="grid min-w-0 items-start gap-8">
        <section
          data-step-item
          className="@container/builder-config space-y-3"
          aria-labelledby="builder-project-heading"
        >
          <div
            data-builder-step-title
            className="flex min-h-[var(--chrome-row-height)] min-w-0 flex-col items-start gap-1 py-2"
          >
            <h2
              id="builder-project-heading"
              tabIndex={-1}
              className="relative min-w-0 flex-1 text-xl font-semibold tracking-tight sm:text-2xl"
            >
              <StepMarker number="01" />
              <span className="sr-only">Step 1: </span>Project configuration
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Choose the project layout and where the kit source should be installed.
            </p>
          </div>
          <div data-builder-step-body className="min-w-0 space-y-3">
            <LayeredSurface className="my-0">
              <fieldset
                data-builder-config-panel
                className={cn(layeredSurfaceInner, layeredSurfaceBody)}
              >
                <legend className="sr-only">Project layout</legend>
                <div
                  data-builder-config-header
                  className={cn(
                    "flex min-h-9 min-w-0 flex-wrap items-center gap-x-3 gap-y-1 px-3 py-1",
                    layeredSurfaceHeader,
                    layeredSurfaceHeaderBoundary,
                  )}
                >
                  <p
                    aria-hidden
                    className="flex min-w-0 flex-1 items-center gap-2 text-sm font-medium"
                  >
                    <Layers3 className="size-3.5 shrink-0 text-muted-foreground" /> Project layout
                  </p>
                  <div className="order-3 grid w-full grid-cols-2 gap-1 sm:order-none sm:inline-flex sm:w-auto">
                    {(["single", "monorepo"] as const).map((option) => (
                      <button
                        key={option}
                        type="button"
                        data-site-segment
                        aria-pressed={layout === option}
                        onClick={() => chooseLayout(option)}
                        className="min-h-10 min-w-0 cursor-pointer rounded-md px-3 text-sm font-medium transition-colors hover:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring lg:min-h-9"
                      >
                        {installLayouts[option].label}
                      </button>
                    ))}
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="min-h-10 min-w-10 lg:min-h-8 lg:min-w-8"
                    aria-label="Reset builder"
                    title="Reset builder"
                    onClick={reset}
                  >
                    <RotateCcw />
                  </Button>
                </div>
                <div className="space-y-1 p-3 text-sm">
                  <p>{installLayouts[layout].context}</p>
                  <p className="text-xs text-muted-foreground">
                    Source: <code className="font-mono">{installLayouts[layout].source}</code>
                  </p>
                </div>
                <div
                  data-builder-paths
                  className="grid min-w-0 gap-3 p-3 @min-[40rem]/builder-config:grid-cols-2"
                >
                  <div className="min-w-0 space-y-1">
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
                      className="h-9 bg-background font-mono"
                    />
                    <p
                      id="builder-workspace-help"
                      className={cn(
                        "text-xs text-muted-foreground",
                        !workspaceValid && "text-destructive",
                      )}
                    >
                      {workspaceValid
                        ? "Relative to the terminal's repository root; the CLI receives this as --cwd."
                        : "Enter a project-relative directory (for example apps/web or features/my-feature)."}
                    </p>
                  </div>
                  <div className="min-w-0 space-y-1">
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
                      className="h-9 bg-background font-mono"
                    />
                    <p
                      id="builder-source-help"
                      className={cn(
                        "text-xs text-muted-foreground",
                        !sourceValid && "text-destructive",
                      )}
                    >
                      {sourceValid
                        ? "Relative to the selected workspace. Used in guidance; actual file targets are declared by each entry."
                        : "Use a safe project-relative directory."}
                    </p>
                  </div>
                </div>
              </fieldset>
            </LayeredSurface>
          </div>
        </section>
        <section data-step-item className="space-y-2" aria-labelledby="builder-entries-heading">
          <div
            data-builder-step-title
            className="flex min-h-[var(--chrome-row-height)] min-w-0 flex-col items-start gap-1 py-2"
          >
            <h2
              id="builder-entries-heading"
              tabIndex={-1}
              className="relative min-w-0 w-full break-words text-xl font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:text-2xl"
            >
              <StepMarker number="02" />
              <span className="sr-only">Step 2: </span>Select kits
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Choose the kits whose plugins you want to browse. Installation choices come in the
              next step.
            </p>
          </div>
          <LayeredSurface className="my-0">
            <div data-builder-step-body className={cn(layeredSurfaceInner, layeredSurfaceBody)}>
              <div
                className={cn(
                  "flex min-h-11 items-center gap-2 px-3 py-2 text-sm font-medium",
                  layeredSurfaceHeader,
                  layeredSurfaceHeaderBoundary,
                )}
              >
                <Layers3 className="size-4 text-muted-foreground" aria-hidden /> Kits
              </div>
              <fieldset className="@container/builder-scopes min-w-0">
                <legend className="sr-only">Kit scopes</legend>
                <div className="grid grid-cols-1">
                  {kitScopes.map(({ kit, full, count }) => {
                    const hasSelection = availableEntries.some(
                      (entry) => entry.kit === kit && validSelection.includes(entry.name),
                    );
                    const title = full?.title ?? (kit === "blocks" ? "Blocks" : kit);
                    return (
                      <div
                        key={kit}
                        data-builder-choice
                        className={cn(
                          builderChoiceClass,
                          "@min-[38rem]/builder-scopes:max-w-[50%]",
                          hasSelection
                            ? "cursor-not-allowed"
                            : "cursor-pointer hover:bg-hover-surface",
                        )}
                      >
                        <label
                          htmlFor={`builder-scope-${kit}`}
                          className="flex min-h-11 min-w-0 flex-1 items-center gap-2 ps-3 py-1.5"
                        >
                          <span className={builderChoiceControlClass}>
                            <Checkbox
                              id={`builder-scope-${kit}`}
                              aria-describedby={`builder-scope-info-${kit}`}
                              aria-label={`Browse ${title}`}
                              checked={scopes.includes(kit)}
                              disabled={hasSelection}
                              onCheckedChange={(checked) =>
                                setScopes((current) =>
                                  checked
                                    ? [...new Set([...current, kit])]
                                    : current.filter((item) => item !== kit),
                                )
                              }
                            />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className={builderChoiceTitleClass}>{title}</span>
                          </span>
                        </label>
                        <BuilderChoiceInfo
                          id={`builder-scope-info-${kit}`}
                          title={title}
                          description={`${full?.description ?? "Browse published installable compositions."} ${hasSelection ? "Deselect its install entries to hide." : `${count} available entries.`}`}
                        />
                      </div>
                    );
                  })}
                </div>
              </fieldset>
            </div>
          </LayeredSurface>
        </section>
        <section data-step-item className="space-y-2" aria-labelledby="builder-plugins-heading">
          <div
            data-builder-step-title
            className="flex min-h-[var(--chrome-row-height)] min-w-0 flex-col items-start gap-1 py-2"
          >
            <h2
              id="builder-plugins-heading"
              tabIndex={-1}
              className="relative min-w-0 w-full break-words text-xl font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:text-2xl"
            >
              <StepMarker number="03" />
              <span className="sr-only">Step 3: </span>Select plugins
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Choose individual capabilities from the selected kits, or install a full kit.
              {layout === "monorepo"
                ? " Select one kit per feature workspace and install cross-kit prerequisites separately."
                : null}
            </p>
          </div>
          <div data-builder-step-body className="min-w-0">
            {entries.length ? (
              <div className="min-w-0 space-y-3 pb-3">
                {groups.length ? (
                  groups.map(({ kit, full, children }) => (
                    <LayeredSurface key={kit} className="my-0">
                      <details
                        open={!collapsedGroups.includes(kit)}
                        onToggle={(event) => {
                          const open = event.currentTarget.open;
                          setCollapsedGroups((current) =>
                            open
                              ? current.filter((item) => item !== kit)
                              : [...new Set([...current, kit])],
                          );
                        }}
                        data-builder-entry-group={kit}
                        className={cn(
                          "@container/builder-plugins group/builder-disclosure",
                          layeredSurfaceInner,
                          layeredSurfaceBody,
                        )}
                      >
                        <summary
                          className={cn(
                            "flex min-h-11 cursor-pointer list-none items-center gap-2 px-3 text-sm font-medium hover:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden",
                            layeredSurfaceHeader,
                            !collapsedGroups.includes(kit) && layeredSurfaceHeaderBoundary,
                          )}
                        >
                          <PackageOpen
                            className="size-4 shrink-0 text-muted-foreground"
                            aria-hidden
                          />
                          <span className="min-w-0 flex-1">
                            {full?.title ?? (kit === "blocks" ? "Blocks" : kit)}
                          </span>
                          <span className="shrink-0 text-xs text-muted-foreground">
                            {
                              availableEntries.filter(
                                (entry) => entry.kit === kit && validSelection.includes(entry.name),
                              ).length
                            }{" "}
                            selected
                          </span>
                          <ChevronDown
                            className="size-4 shrink-0 text-muted-foreground transition-transform group-open/builder-disclosure:rotate-180"
                            aria-hidden
                          />
                        </summary>
                        {full ? entryRow(full) : null}
                        {children.length ? (
                          <div className="min-w-0 space-y-2 pb-2">
                            {groupCapabilities(children).map((capability) => (
                              <fieldset
                                key={capability.id}
                                className="min-w-0"
                                aria-labelledby={`builder-capability-${kit}-${capability.id}`}
                                data-builder-capability={capability.id}
                              >
                                <legend
                                  id={`builder-capability-${kit}-${capability.id}`}
                                  className="px-3 pb-1 pt-2 text-[11px] font-medium leading-tight text-muted-foreground"
                                >
                                  {capability.title}
                                </legend>
                                <div
                                  data-builder-plugin-grid
                                  className="grid min-w-0 grid-cols-1 @min-[38rem]/builder-plugins:grid-cols-2"
                                >
                                  {capability.entries.map((entry) => entryRow(entry))}
                                </div>
                              </fieldset>
                            ))}
                          </div>
                        ) : null}
                      </details>
                    </LayeredSurface>
                  ))
                ) : (
                  <p className="p-4 text-sm text-muted-foreground">
                    Choose a kit in step 2 to browse its installable entries.
                  </p>
                )}
              </div>
            ) : (
              <div className="flex items-start gap-3 bg-secondary/20 p-4">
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
          </div>
        </section>
        <section data-step-item aria-labelledby="builder-output-heading" className="min-w-0">
          <div className="min-w-0 space-y-2">
            <div
              data-builder-step-title
              className="flex min-h-[var(--chrome-row-height)] min-w-0 flex-col items-start gap-1 py-2"
            >
              <h2
                id="builder-output-heading"
                tabIndex={-1}
                className="relative min-w-0 break-words text-xl font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:text-2xl"
              >
                <StepMarker number="04" />
                <span className="sr-only">Step 4: </span>Installation output
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Choose your package manager, then review and copy commands or an agent prompt. This
                builder never modifies your repository.
              </p>
            </div>
            <LayeredSurface className="my-0">
              <div
                data-builder-step-body
                className={cn("@container/output", layeredSurfaceInner, layeredSurfaceBody)}
              >
                <fieldset data-builder-manager className="min-w-0">
                  <legend className="sr-only">Package manager</legend>
                  <div
                    data-builder-config-header
                    className={cn(
                      "flex min-h-9 min-w-0 flex-wrap items-center gap-x-3 gap-y-1 px-3 py-1",
                      layeredSurfaceHeader,
                      layeredSurfaceHeaderBoundary,
                    )}
                  >
                    <p
                      aria-hidden
                      className="flex min-w-0 flex-1 items-center gap-2 text-sm font-medium"
                    >
                      <PackageOpen className="size-3.5 shrink-0 text-muted-foreground" />
                      Package manager
                    </p>
                    <div className="grid w-full grid-cols-4 gap-1 sm:inline-flex sm:w-auto">
                      {packageManagers.map((option) => (
                        <button
                          key={option.id}
                          type="button"
                          data-site-segment
                          aria-pressed={manager === option.id}
                          onClick={() => setManager(option.id)}
                          className="min-h-10 min-w-0 cursor-pointer rounded-md px-3 font-mono text-xs transition-colors hover:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring lg:min-h-9"
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </fieldset>
                <div className="min-w-0 space-y-3 p-3 sm:p-4">
                  <div className="flex min-w-0 flex-wrap items-center gap-3">
                    <p className="text-[13px] font-medium text-foreground">
                      {validSelection.length
                        ? `${validSelection.length} ${validSelection.length === 1 ? "entry" : "entries"} selected`
                        : "No entries selected"}
                    </p>
                    <a
                      href={returnHref}
                      onClick={() => {
                        if (!returnEntry) return;
                        setCollapsedGroups((current) =>
                          current.filter((kit) => kit !== returnEntry.kit),
                        );
                        // A collapsed native details target may open after the native
                        // hash navigation attempts focus. Restore focus after React
                        // exposes the checkbox; leave scrolling/history to the anchor.
                        requestAnimationFrame(() => {
                          if (window.location.hash !== returnHref) return;
                          const target = document.getElementById(returnHref.slice(1));
                          if (target?.getClientRects().length)
                            target.focus({ preventScroll: true });
                        });
                      }}
                      className="inline-flex min-h-8 items-center gap-1 rounded-md px-2 text-sm font-medium text-link hover:bg-hover-surface focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      <ArrowUp className="size-3.5" aria-hidden />
                      Return to selection
                    </a>
                  </div>
                  {output ? (
                    <div className="space-y-2">
                      <dl
                        data-builder-output-summary
                        className="grid min-w-0 gap-x-4 gap-y-2 @min-[36rem]/output:grid-cols-3"
                      >
                        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-baseline gap-2 @min-[36rem]/output:block">
                          <dt className="text-[13px] font-medium text-muted-foreground">
                            Project layout
                          </dt>
                          <dd className="break-words text-[14px] font-medium">
                            {installLayouts[layout].label}
                          </dd>
                        </div>
                        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-baseline gap-2 @min-[36rem]/output:block">
                          <dt className="text-[13px] font-medium text-muted-foreground">
                            Target workspace (--cwd)
                          </dt>
                          <dd className="break-all font-mono text-[13px]">
                            <code>{output.cwd}</code>
                          </dd>
                        </div>
                        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-baseline gap-2 @min-[36rem]/output:block">
                          <dt className="text-[13px] font-medium text-muted-foreground">
                            Source directory (guidance)
                          </dt>
                          <dd className="break-all font-mono text-[13px]">
                            <code>{output.sourceDirectory}</code>
                          </dd>
                        </div>
                      </dl>
                      {targetDirectories.length ? (
                        <details className="group/output-dirs">
                          <summary className="flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-md text-[13px] font-medium text-link hover:bg-hover-surface focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                            <ChevronDown
                              className="size-3.5 transition-transform group-open/output-dirs:rotate-180"
                              aria-hidden
                            />
                            Declared Feature Kit directories ({targetDirectories.length})
                          </summary>
                          <ul className="space-y-1 break-all pb-2 ps-5 font-mono text-xs">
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
                          <p className="ps-5 text-xs text-muted-foreground">
                            Includes declared Feature Kit dependencies; review the CLI dry run for
                            UI alias paths and resolved files.
                          </p>
                        </details>
                      ) : null}
                    </div>
                  ) : null}
                  {prerequisites.length > 0 && (
                    <div role="note" className="bg-secondary/25 px-3 py-3 text-xs">
                      Install and expose these separate workspace packages first:{" "}
                      {prerequisites.join(", ")}. See the item documentation for the exact package
                      exports. Do not copy an existing kit into another workspace.
                    </div>
                  )}
                  {!output ? (
                    <div role="status" className="bg-secondary/35 p-4 text-sm">
                      Enter valid project and source directories to generate commands.
                    </div>
                  ) : (
                    <Tabs defaultValue="cli" className="min-w-0 gap-3">
                      <TabsList
                        aria-label="Output format"
                        className={cn(
                          "grid min-h-[var(--chrome-row-height)] w-full min-w-0 grid-cols-3 gap-1 group-data-horizontal/tabs:h-auto rounded-md p-1",
                          layeredSurfaceHeader,
                        )}
                      >
                        <TabsTrigger
                          data-site-segment
                          value="cli"
                          className="h-full min-w-0 cursor-pointer whitespace-normal border-0 px-1 text-center leading-tight hover:bg-hover-surface data-active:bg-primary/10 data-active:text-link dark:data-active:bg-primary/10 dark:data-active:text-link"
                        >
                          CLI commands
                        </TabsTrigger>
                        <TabsTrigger
                          data-site-segment
                          value="json"
                          className="h-full min-w-0 cursor-pointer whitespace-normal border-0 px-1 text-center leading-tight hover:bg-hover-surface data-active:bg-primary/10 data-active:text-link dark:data-active:bg-primary/10 dark:data-active:text-link"
                        >
                          Registry config
                        </TabsTrigger>
                        <TabsTrigger
                          data-site-segment
                          value="agent"
                          className="h-full min-w-0 cursor-pointer whitespace-normal border-0 px-1 text-center leading-tight hover:bg-hover-surface data-active:bg-primary/10 data-active:text-link dark:data-active:bg-primary/10 dark:data-active:text-link"
                        >
                          Agent prompt
                        </TabsTrigger>
                      </TabsList>
                      <TabsContent
                        value="cli"
                        className={cn(builderOutputPanelClass, "[&_[data-site-code-viewer]]:my-3")}
                      >
                        <div className="flex min-h-[var(--chrome-row-height)] flex-wrap items-center justify-between gap-2 text-sm font-medium">
                          <p className="flex items-center gap-2">
                            <Terminal className="size-4 text-link" aria-hidden />
                            Run from the repository root
                          </p>
                          <CopyButton
                            label="Copy all commands"
                            displayLabel="Copy all commands"
                            text={[output.projectInfo, output.setup, output.preview, output.install]
                              .filter(Boolean)
                              .join("\n")}
                          />
                        </div>
                        <CodeViewer defaultWrap title="Inspect the workspace" data-language="Shell">
                          <code>{output.projectInfo}</code>
                        </CodeViewer>
                        <CodeViewer defaultWrap title="Register namespace" data-language="Shell">
                          <code>{output.setup}</code>
                        </CodeViewer>
                        {output.preview && output.install ? (
                          <>
                            <CodeViewer
                              defaultWrap
                              title="Preview before writing"
                              data-language="Shell"
                            >
                              <code>{output.preview}</code>
                            </CodeViewer>
                            <CodeViewer
                              defaultWrap
                              title="Install selected entries"
                              data-language="Shell"
                            >
                              <code>{output.install}</code>
                            </CodeViewer>
                            <p className="px-3 py-3 text-xs text-muted-foreground">
                              Review the dry run and dependencies before installing.
                            </p>
                          </>
                        ) : (
                          <p className="px-3 py-3 text-xs text-muted-foreground">
                            No entries selected. These commands only inspect the workspace and
                            register the namespace.
                          </p>
                        )}
                      </TabsContent>
                      <TabsContent
                        value="json"
                        className={cn(builderOutputPanelClass, "[&_[data-site-code-viewer]]:my-3")}
                      >
                        <p className="px-3 py-3 text-sm text-muted-foreground">
                          Merge this into the existing <code>components.json</code> in{" "}
                          <code>{output.cwd}</code>. Do not replace your current configuration.
                        </p>
                        <CodeViewer defaultWrap title="components.json" data-language="JSON">
                          <code>{getRegistryJson()}</code>
                        </CodeViewer>
                      </TabsContent>
                      <TabsContent value="agent" className={builderOutputPanelClass}>
                        <div className="flex min-h-[var(--chrome-row-height)] items-center justify-between gap-2 px-3">
                          <p className="text-sm font-medium">
                            Copy-ready implementation instructions
                          </p>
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
                          className="whitespace-pre-wrap break-words rounded-lg bg-secondary/20 p-4 font-mono text-xs leading-relaxed"
                          data-lenis-prevent-horizontal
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
              </div>
            </LayeredSurface>
          </div>
        </section>
      </div>
    </div>
  );
}
