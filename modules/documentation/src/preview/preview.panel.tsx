"use client";

import { getRegisteredItem } from "@modules/registry";
import {
  LayeredSurface,
  layeredSurfaceBody,
  layeredSurfaceHeader,
  layeredSurfaceHeaderBoundary,
  layeredSurfaceInner,
  siteSwitcherGroup,
  siteSwitcherItem,
} from "@modules/website/catalog";
import { Button } from "@packages/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@packages/ui/components/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@packages/ui/components/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@packages/ui/components/tabs";
import { ToggleGroup, ToggleGroupItem } from "@packages/ui/components/toggle-group";
import { cn } from "@packages/ui/lib/utils";
import {
  ArrowUpRight,
  Bot,
  ChevronLeft,
  ChevronRight,
  Code2,
  CodeXml,
  Eye,
  FileCode,
  Maximize2,
  Minimize2,
  Monitor,
  RotateCw,
  Smartphone,
  Tablet,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { type ReactNode, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  CodeActions,
  CodeContent,
  CopyButton,
  setCodeWrapPreference,
  useCodeWrapPreference,
} from "../code/index";
import {
  type PackageManager,
  packageManagers,
  registryNamespace,
  registryUrlTemplate,
} from "../install/install.config";
import { PackageManagerMenu, useInstallPackageManager } from "../install/install.manager";
import {
  type DocsLocale,
  DocsLocalizationSettingsFields,
  DocsPreviewLocalization,
  useDocsLocalization,
} from "../localization/docs-localization";
import { getExampleAgentPrompt } from "./preview.agent-prompt";
import {
  consumerAliases as aliasOptions,
  type ConsumerAlias,
  getConsumerCode,
  getRegistryRouteAlias,
  getRegistrySourceName,
} from "./preview.consumer-code";
import { previewExpansionId, usePreviewExpansion } from "./preview.expansion";
import { PreviewFileExplorer, usePreviewFileWorkspace } from "./preview.files";
import { getPreviewInstallCommand } from "./preview.install-command";
import { PreviewThemeBoundary, PreviewThemeButton, usePreviewTheme } from "./preview.theme";
import {
  type PreviewUrlPatch,
  type PreviewUrlState,
  usePreviewUrlState,
} from "./preview.url-state";

const devices = [
  { name: "Mobile", width: 375, icon: Smartphone },
  { name: "Tablet", width: 768, icon: Tablet },
  { name: "Desktop", width: 1280, icon: Monitor },
] as const;

const previewIconGroup = siteSwitcherGroup;
const previewIconControl = cn(siteSwitcherItem, "size-8 px-0");

function CopyTargetSelector({
  alias,
  onChange,
}: {
  alias: ConsumerAlias;
  onChange: (alias: ConsumerAlias) => void;
}) {
  const current = aliasOptions.find((option) => option.value === alias);
  const compactLabel = { root: "Root", source: "Src", workspace: "Workspace" }[alias];
  return (
    <Select
      value={alias}
      onValueChange={(value) => {
        const option = aliasOptions.find((option) => option.value === value);
        if (option) onChange(option.value);
      }}
    >
      <SelectTrigger
        aria-label="Copy target"
        title={current ? `${current.label} · ${current.description}` : "Copy target"}
        className={cn(siteSwitcherGroup, "h-8 max-w-full gap-1.5 px-2 py-0 text-xs font-medium")}
      >
        <CodeXml aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
        <SelectValue>{compactLabel}</SelectValue>
        <span className="sr-only">
          {current?.label} · {current?.description}
        </span>
      </SelectTrigger>
      <SelectContent
        layered
        align="end"
        alignItemWithTrigger={false}
        className="w-52 max-w-[calc(100vw-1rem)]"
      >
        {aliasOptions.map((option) => (
          <SelectItem key={option.value} value={option.value} className="min-h-10 pe-6">
            <span className="flex flex-col items-start gap-0">
              <span>{option.label}</span>
              <span className="font-mono text-[10px] text-muted-foreground">
                {option.description}
              </span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

const previewBodyClass =
  "min-h-0 min-w-0 flex-none h-[clamp(240px,55dvh,480px)] [content-visibility:visible]";
const previewGuidanceClass = cn(
  "flex shrink-0 flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs",
  layeredSurfaceHeader,
  layeredSurfaceHeaderBoundary,
);

type PreviewMetrics = {
  available: number;
  rendered: number;
  canScrollLeft: boolean;
  canScrollRight: boolean;
};

function PreviewViewport({
  children,
  width,
  cardTitle,
  cardDescription,
  contentLayout,
}: {
  children: ReactNode;
  width: number;
  contentLayout?: "default" | "form";
  cardTitle?: string;
  cardDescription?: string;
}) {
  const mobileWidth = devices[0].width;
  const canvasRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [metrics, setMetrics] = useState<PreviewMetrics>({
    available: 0,
    rendered: 0,
    canScrollLeft: false,
    canScrollRight: false,
  });

  const measure = useCallback(() => {
    const canvas = canvasRef.current;
    const viewport = viewportRef.current;
    if (!canvas || !viewport) return;
    const styles = window.getComputedStyle(canvas);
    const available = Math.max(
      0,
      Math.floor(
        canvas.clientWidth -
          Number.parseFloat(styles.paddingLeft) -
          Number.parseFloat(styles.paddingRight),
      ),
    );
    const rendered = Math.round(viewport.getBoundingClientRect().width);
    const maxScroll = Math.max(0, canvas.scrollWidth - canvas.clientWidth);
    const rtl = styles.direction === "rtl";
    const canScrollLeft = rtl ? canvas.scrollLeft > -maxScroll + 1 : canvas.scrollLeft > 1;
    const canScrollRight = rtl ? canvas.scrollLeft < -1 : canvas.scrollLeft < maxScroll - 1;
    setMetrics((previous) =>
      previous.available === available &&
      previous.rendered === rendered &&
      previous.canScrollLeft === canScrollLeft &&
      previous.canScrollRight === canScrollRight
        ? previous
        : { available, rendered, canScrollLeft, canScrollRight },
    );
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const viewport = viewportRef.current;
    if (!canvas || !viewport) return;
    const observer = new ResizeObserver(measure);
    observer.observe(canvas);
    observer.observe(viewport);
    measure();
    return () => observer.disconnect();
  }, [measure]);

  const previousWidth = useRef(width);
  useEffect(() => {
    if (previousWidth.current === width) return;
    previousWidth.current = width;
    // A new preset starts at the leading edge, including right-to-left previews.
    if (canvasRef.current) canvasRef.current.scrollLeft = 0;
    measure();
  }, [width, measure]);

  function pan(direction: -1 | 1) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.scrollBy({
      left: direction * Math.max(120, Math.floor(canvas.clientWidth * 0.75)),
      behavior: "auto",
    });
    measure();
  }

  const hasOverflow = metrics.canScrollLeft || metrics.canScrollRight;
  const mobilePreset = width === mobileWidth;
  const exceedsCanvas = !mobilePreset && metrics.available > 0 && width > metrics.available;
  return (
    <>
      <output aria-label="Current preview width" className="sr-only">
        {`${devices.find((device) => device.width === width)?.name ?? "Mobile"} · ${mobilePreset && metrics.rendered > 0 && metrics.rendered < mobileWidth ? metrics.rendered : width}px`}
      </output>
      {(hasOverflow || exceedsCanvas) && (
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 bg-secondary/40 px-3 py-2">
          <p className="min-w-0 flex-1 text-xs text-muted-foreground" role="status">
            {exceedsCanvas ? (
              <>
                <span className="font-medium text-foreground">{width}px preview</span> ·{" "}
                {metrics.available}px available. Scroll sideways to see the rest, or choose a
                smaller device size.
              </>
            ) : (
              "The example has more horizontal content. Scroll sideways to see the rest."
            )}
          </p>
          <div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              size="icon-sm"
              variant="outline"
              aria-label="Scroll preview left"
              disabled={!metrics.canScrollLeft}
              onClick={() => pan(-1)}
            >
              <ChevronLeft aria-hidden />
            </Button>
            <Button
              type="button"
              size="icon-sm"
              variant="outline"
              aria-label="Scroll preview right"
              disabled={!metrics.canScrollRight}
              onClick={() => pan(1)}
            >
              <ChevronRight aria-hidden />
            </Button>
          </div>
        </div>
      )}
      <section
        ref={canvasRef}
        data-preview-canvas
        aria-label={
          hasOverflow ? "Example preview, scroll horizontally for more content" : "Example preview"
        }
        tabIndex={hasOverflow ? 0 : undefined}
        onScroll={measure}
        className={cn(
          "flex min-w-0 flex-1 items-start overflow-x-auto scroll-fade-x [--scroll-fade-size:12px] focus-within:[mask-image:none] forced-colors:[mask-image:none] overscroll-x-contain px-3 py-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:px-4 sm:py-6 xl:py-8",
          layeredSurfaceBody,
        )}
        data-lenis-prevent-horizontal
      >
        <Card
          ref={viewportRef}
          data-preview-viewport
          className="@container/preview relative mx-auto min-w-0 shrink-0 bg-background text-foreground"
          style={{ width: mobilePreset ? `min(${mobileWidth}px, 100%)` : width }}
        >
          {cardTitle && (
            <CardHeader>
              <CardTitle>{cardTitle}</CardTitle>
              {cardDescription && <CardDescription>{cardDescription}</CardDescription>}
            </CardHeader>
          )}
          {contentLayout === "form" ? (
            children
          ) : (
            <CardContent className="min-w-0 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
              {children}
            </CardContent>
          )}
        </Card>
      </section>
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
  agentPrompt,
  sourceHref,
  sourceLabel,
  mobileFirst: _mobileFirst = true,
  consumerAliases = false,
  contentLayout = "default",
}: {
  title: string;
  code: string;
  children: ReactNode;
  filename?: string;
  language?: string;
  registryItems?: readonly string[];
  /** Override Feature Kit installation guidance for a native CLI example. */
  agentPrompt?: string | ((code: string, alias?: ConsumerAlias) => string);
  /** Optional exact example/implementation link. Otherwise use registered payloads. */
  sourceHref?: string;
  sourceLabel?: string;
  /** Retained for existing authored previews; all previews now start at Mobile width. */
  mobileFirst?: boolean;
  /** Examples verified in standalone alias layouts and workspace consumers. */
  consumerAliases?: boolean;
  contentLayout?: "default" | "form";
}) {
  const pathname = usePathname();
  const titleId = useId();
  const exampleId = previewExpansionId(pathname, title, code);
  const query = usePreviewUrlState(exampleId, pathname);
  const [localAlias, setLocalAlias] = useState<ConsumerAlias>("root");
  const [globalManager, setGlobalManager] = useInstallPackageManager();
  const [globalWrap] = useCodeWrapPreference(false);
  const localization = useDocsLocalization();
  const [revision, setRevision] = useState(0);
  const [localView, setLocalView] = useState<NonNullable<PreviewUrlState["view"]>>("preview");
  const [localWidth, setLocalWidth] = useState<375 | 768 | 1280>(375);
  const [localPreferences, setLocalPreferences] = useState<
    Pick<PreviewUrlState, "manager" | "locale" | "wrap">
  >({});
  const registryRouteAlias = getRegistryRouteAlias(pathname, getRegisteredItem);
  const supportsConsumerAliases = consumerAliases || registryRouteAlias === "workspace";
  const alias =
    registryRouteAlias ?? (consumerAliases ? (query.state.target ?? localAlias) : "root");
  const manager = query.state.manager ?? localPreferences.manager ?? globalManager;
  const wrap = query.state.wrap ?? localPreferences.wrap ?? globalWrap;
  const locale = query.state.locale ?? localPreferences.locale ?? localization.settings.locale;
  const view =
    query.state.view === "agent-prompt" && !agentPrompt && !registryItems?.length
      ? "preview"
      : (query.state.view ?? localView);
  const width = query.state.device ?? localWidth;
  const { theme, override, setOverride } = usePreviewTheme(query.state.theme);
  const selectedCode = supportsConsumerAliases ? getConsumerCode(code, alias) : code;
  const files = usePreviewFileWorkspace({
    ...(filename ? { filename } : {}),
    language,
    code: selectedCode,
    ...(registryItems ? { items: registryItems } : {}),
    alias,
    active: view === "code",
    selectedFile: query.state.file,
  });
  const snapshot = useMemo<PreviewUrlState>(
    () => ({
      view,
      file: files.file.id,
      target: alias,
      manager,
      device: width,
      locale,
      theme: override ?? "site",
      wrap,
      expanded: query.state.expanded ?? false,
    }),
    [view, files.file.id, alias, manager, width, locale, override, wrap, query.state.expanded],
  );
  function writeQuery(patch: PreviewUrlPatch) {
    query.setQueryState(patch, { snapshot });
  }
  const expansion = usePreviewExpansion({
    pathname,
    title,
    code,
    queryExpanded: query.state.expanded ?? false,
    onExpandedChange: (expanded) => writeQuery({ expanded }),
  });
  // A global control elsewhere still updates the currently shared example.
  // Initial hydration/history traversal never overwrite explicit URL choices.
  const previousGlobals = useRef({
    active: query.active,
    navigation: query.navigationVersion,
    wrap: globalWrap,
    manager: globalManager,
    locale: localization.settings.locale,
  });
  useEffect(() => {
    const previous = previousGlobals.current;
    previousGlobals.current = {
      active: query.active,
      navigation: query.navigationVersion,
      wrap: globalWrap,
      manager: globalManager,
      locale: localization.settings.locale,
    };
    if (!query.active) {
      const managerChanged = previous.manager !== globalManager;
      const wrapChanged = previous.wrap !== globalWrap;
      const localeChanged = previous.locale !== localization.settings.locale;
      if (managerChanged || wrapChanged || localeChanged) {
        setLocalPreferences((current) => {
          const next = { ...current };
          if (managerChanged) delete next.manager;
          if (wrapChanged) delete next.wrap;
          if (localeChanged) delete next.locale;
          return next;
        });
      }
      return;
    }
    if (!previous.active || previous.navigation !== query.navigationVersion) return;
    const patch: PreviewUrlPatch = {};
    if (previous.wrap !== globalWrap && query.state.wrap !== globalWrap) patch.wrap = globalWrap;
    if (previous.manager !== globalManager && query.state.manager !== globalManager)
      patch.manager = globalManager;
    if (
      previous.locale !== localization.settings.locale &&
      query.state.locale !== localization.settings.locale
    )
      patch.locale = localization.settings.locale;
    if (Object.keys(patch).length) query.setQueryState(patch, { snapshot, history: "replace" });
  }, [query, snapshot, globalWrap, globalManager, localization.settings.locale]);
  const navigation = useRef({ version: query.navigationVersion, exampleId });
  const setFile = files.setSelection;
  // A shared/reloaded example still owns its last valid controls after a different
  // card claims the URL. History traversal resets local caches first, then applies
  // the active snapshot; direct query values never change global preferences.
  const {
    view: queryView,
    file: queryFile,
    target: queryTarget,
    device: queryDevice,
    theme: queryTheme,
    manager: queryManager,
    locale: queryLocale,
    wrap: queryWrap,
  } = query.state;
  useEffect(() => {
    if (
      navigation.current.version !== query.navigationVersion ||
      navigation.current.exampleId !== exampleId
    ) {
      navigation.current = { version: query.navigationVersion, exampleId };
      setLocalView("preview");
      setLocalAlias("root");
      setLocalWidth(375);
      setFile("example");
      setOverride(undefined);
      setLocalPreferences({});
    }
    if (!query.active) return;
    if (queryView) setLocalView(queryView);
    if (queryTarget) setLocalAlias(registryRouteAlias ?? queryTarget);
    if (queryDevice) setLocalWidth(queryDevice);
    if (queryFile) setFile(files.file.id);
    if (queryTheme) setOverride(queryTheme === "site" ? undefined : queryTheme);
    setLocalPreferences((current) => {
      const next = {
        ...current,
        ...(queryManager ? { manager: queryManager } : {}),
        ...(queryLocale ? { locale: queryLocale } : {}),
        ...(queryWrap !== undefined ? { wrap: queryWrap } : {}),
      };
      return next.manager === current.manager &&
        next.locale === current.locale &&
        next.wrap === current.wrap
        ? current
        : next;
    });
  }, [
    query.active,
    queryView,
    queryFile,
    queryTarget,
    queryDevice,
    queryTheme,
    queryManager,
    queryLocale,
    queryWrap,
    query.navigationVersion,
    exampleId,
    registryRouteAlias,
    files.file.id,
    setFile,
    setOverride,
  ]);
  function selectView(next: string) {
    if (next !== "preview" && next !== "code" && next !== "agent-prompt") return;
    setLocalView(next);
    writeQuery({ view: next });
  }
  function selectAlias(next: ConsumerAlias) {
    setLocalAlias(next);
    writeQuery({ target: next });
  }
  function selectManager(next: PackageManager) {
    setGlobalManager(next);
    writeQuery({ manager: next });
  }
  function selectLocale(next: DocsLocale) {
    localization.update({ locale: next, enabled: true });
    writeQuery({ locale: next });
  }
  function toggleWrap() {
    setCodeWrapPreference(!wrap);
    writeQuery({ wrap: !wrap });
  }
  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setOverride(next);
    writeQuery({ theme: next });
  }
  const customPrompt =
    typeof agentPrompt === "function"
      ? agentPrompt(selectedCode, supportsConsumerAliases ? alias : undefined)
      : agentPrompt;
  const prompt =
    customPrompt ??
    (registryItems?.length
      ? getExampleAgentPrompt({
          title,
          code: selectedCode,
          pathname,
          items: registryItems,
          ...(supportsConsumerAliases ? { alias } : {}),
        })
      : null);
  const rawSources = sourceHref
    ? [{ href: sourceHref, label: sourceLabel ?? "Original example source" }]
    : [];
  const registrySources = [...new Set(registryItems ?? [])].flatMap((name) => {
    const target = getRegistrySourceName(name, alias);
    const item = getRegisteredItem(target);
    return item
      ? [{ href: `/r/${encodeURIComponent(item.name)}.json`, label: item.title ?? item.name }]
      : [];
  });
  const sources =
    sourceHref && !supportsConsumerAliases && !registryRouteAlias
      ? rawSources
      : [...rawSources, ...registrySources];
  const cardDescription = registryItems?.[0]
    ? getRegisteredItem(registryItems[0])?.description
    : sourceHref === "/examples/components.tsx.txt"
      ? "Upstream Base UI-compatible shadcn component."
      : undefined;
  const installCommand = getPreviewInstallCommand(
    {
      pathname,
      manager,
      nativePrompt: customPrompt ?? null,
      ...(registryItems ? { registryItems } : {}),
      ...(supportsConsumerAliases ? { alias } : {}),
      ...(sourceHref ? { sourceHref } : {}),
    },
    getRegisteredItem,
    { packageManagers, registryNamespace, registryUrlTemplate },
  );
  return (
    <LayeredSurface
      {...expansion.panelProps}
      aria-labelledby={expansion.expanded ? titleId : undefined}
    >
      <section
        className={cn("@container/preview-panel", layeredSurfaceInner)}
        data-docs-preview
        aria-labelledby={titleId}
      >
        <Tabs value={view} onValueChange={(next) => selectView(String(next))} className="gap-0">
          <div
            data-preview-settings-row
            className={cn(
              "flex min-w-0 flex-wrap items-center justify-between gap-x-1.5 gap-y-1 px-2 py-1.5 sm:px-3",
              layeredSurfaceHeader,
              layeredSurfaceHeaderBoundary,
            )}
          >
            <span id={titleId} className="sr-only">
              {title}
            </span>
            <TabsList aria-label="Example view" className={previewIconGroup}>
              {[
                { value: "preview", label: "Preview", Icon: Eye },
                { value: "code", label: "Code", Icon: Code2 },
                ...(prompt ? [{ value: "agent-prompt", label: "Agent prompt", Icon: Bot }] : []),
              ].map(({ value, label, Icon }) => (
                <TabsTrigger
                  key={value}
                  value={value}
                  aria-label={label}
                  title={label}
                  className={previewIconControl}
                >
                  <Icon aria-hidden className="size-4" />
                </TabsTrigger>
              ))}
            </TabsList>
            <div
              data-preview-options
              className="ms-auto flex min-w-0 flex-wrap items-center justify-end gap-1.5 @min-[21rem]/preview-panel:border-s @min-[21rem]/preview-panel:border-border @min-[21rem]/preview-panel:ps-1.5"
            >
              <fieldset className={cn(siteSwitcherGroup, "flex min-w-0")}>
                <legend className="sr-only">Preview actions</legend>
                {view === "preview" && (
                  <>
                    <PreviewThemeButton
                      theme={theme}
                      onToggle={toggleTheme}
                      className={previewIconControl}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Refresh preview"
                      title="Reset preview example"
                      onClick={() => setRevision((value) => value + 1)}
                      className={previewIconControl}
                    >
                      <RotateCw aria-hidden className="size-4" />
                    </Button>
                  </>
                )}
                {expansion.expanded ? (
                  <Button
                    ref={expansion.closeRef}
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Exit expanded preview"
                    title="Exit expanded preview"
                    onClick={expansion.exit}
                    className={previewIconControl}
                  >
                    <Minimize2 aria-hidden className="size-4" />
                  </Button>
                ) : (
                  <Button
                    data-preview-expand
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Expand preview"
                    title="Expand preview"
                    onClick={expansion.expand}
                    className={previewIconControl}
                  >
                    <Maximize2 aria-hidden className="size-4" />
                  </Button>
                )}
                <a
                  href={query.standaloneHref(pathname, snapshot)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open preview in a new tab"
                  title="Open preview in a new tab"
                  className={cn(previewIconControl, "inline-flex items-center justify-center")}
                >
                  <ArrowUpRight aria-hidden className="size-4" />
                </a>
              </fieldset>
              {view === "preview" && (
                <>
                  <ToggleGroup
                    aria-label="Preview device width"
                    multiple={false}
                    variant="default"
                    size="default"
                    spacing={0}
                    value={[String(width)]}
                    onValueChange={(next) => {
                      const selection = next[0];
                      const device = devices.find((device) => String(device.width) === selection);
                      if (device) {
                        setLocalWidth(device.width);
                        writeQuery({ device: device.width });
                      }
                    }}
                    className={previewIconGroup}
                  >
                    {devices.map(({ name, width: preset, icon: Icon }) => (
                      <ToggleGroupItem
                        key={name}
                        type="button"
                        value={String(preset)}
                        aria-label={`${name} ${preset} pixels`}
                        title={`${name} · ${preset}px`}
                        className={previewIconControl}
                      >
                        <Icon aria-hidden className="size-4" />
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                  <div className="shrink-0 @min-[21rem]/preview-panel:border-s @min-[21rem]/preview-panel:border-border @min-[21rem]/preview-panel:ps-1.5">
                    <DocsLocalizationSettingsFields locale={locale} onLocaleChange={selectLocale} />
                  </div>
                </>
              )}
              {view !== "preview" && consumerAliases && !registryRouteAlias && (
                <CopyTargetSelector alias={alias} onChange={selectAlias} />
              )}
              {view === "code" && files.source !== undefined && (
                <CodeActions text={files.source} wrap={wrap} onToggleWrap={toggleWrap} />
              )}
              {installCommand && (
                <fieldset className={cn(siteSwitcherGroup, "flex max-w-full min-w-0 items-center")}>
                  <legend className="sr-only">Install command</legend>
                  <PackageManagerMenu manager={manager} onChange={selectManager} />
                  <span
                    className="hidden max-w-36 min-w-0 truncate px-1 font-mono text-xs text-muted-foreground @min-[28rem]/preview-panel:inline"
                    title={installCommand.command}
                  >
                    {installCommand.command}
                  </span>
                  <CopyButton
                    text={installCommand.command}
                    label={installCommand.label}
                    iconOnly
                    className={cn(siteSwitcherItem, "size-8 px-0")}
                  />
                </fieldset>
              )}
            </div>
          </div>
          <TabsContent
            value="preview"
            keepMounted
            inert={view !== "preview"}
            data-preview-body-active={view === "preview"}
            data-preview-body
            className={cn(previewBodyClass, "overflow-hidden", layeredSurfaceBody)}
          >
            <div className="h-full min-h-0 overflow-y-auto scroll-fade-y [--scroll-fade-size:12px] focus-within:scroll-fade-none forced-colors:scroll-fade-none">
              <PreviewThemeBoundary {...(override ? { theme: override } : {})}>
                <PreviewViewport
                  width={width}
                  contentLayout={contentLayout}
                  cardTitle={title}
                  {...(cardDescription ? { cardDescription } : {})}
                >
                  <DocsPreviewLocalization key={revision} locale={locale}>
                    {children}
                  </DocsPreviewLocalization>
                </PreviewViewport>
              </PreviewThemeBoundary>
            </div>
          </TabsContent>
          <TabsContent
            value="code"
            inert={view !== "code"}
            data-preview-body-active={view === "code"}
            data-preview-body
            className={cn(previewBodyClass, "flex flex-col overflow-hidden", layeredSurfaceBody)}
          >
            <div className="flex min-h-0 min-w-0 flex-1 flex-col @min-[34rem]/preview-panel:flex-row">
              <PreviewFileExplorer
                example={files.example}
                groups={files.groups}
                selected={files.file.id}
                onSelect={(file) => {
                  files.setSelection(file);
                  writeQuery({ file });
                }}
              />
              <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
                <div className={previewGuidanceClass}>
                  <span
                    className="min-w-0 break-all font-mono text-muted-foreground"
                    title={files.file.path}
                  >
                    {files.file.path}
                  </span>
                  <p className="text-muted-foreground">
                    {files.file.item
                      ? "Published registry source"
                      : "Copy this example into your project."}
                  </p>
                </div>
                {files.source !== undefined ? (
                  <CodeContent
                    code={files.source}
                    language={files.language}
                    wrap={wrap}
                    className="min-h-0 flex-1 overflow-auto text-xs leading-relaxed"
                  />
                ) : (
                  <div
                    className="flex min-h-0 flex-1 items-center justify-center gap-2 p-4 text-xs text-muted-foreground"
                    role="status"
                  >
                    {files.error ? (
                      <>
                        Source unavailable.{" "}
                        <Button type="button" size="sm" variant="outline" onClick={files.retry}>
                          Retry
                        </Button>
                      </>
                    ) : (
                      "Loading registry source…"
                    )}
                  </div>
                )}
              </div>
            </div>
            {sources.length > 0 && (
              <details className="shrink-0 max-h-32 overflow-y-auto scroll-fade-y [--scroll-fade-size:8px] focus-within:[mask-image:none] forced-colors:[mask-image:none] border-t border-border px-3 py-1 text-xs">
                <summary className="cursor-pointer py-1 font-medium text-muted-foreground focus-visible:outline-ring">
                  Source and dependencies
                </summary>
                <div className="grid min-w-0 gap-1 sm:grid-cols-2">
                  {sources.map(({ href, label }) => (
                    <a
                      key={href}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="group flex min-w-0 items-center gap-2 rounded-md p-2 font-medium text-foreground hover:bg-hover-surface focus-visible:outline-ring"
                    >
                      <FileCode aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                      <span className="min-w-0 flex-1 break-words group-hover:text-link">
                        {label}
                      </span>
                      <ArrowUpRight
                        aria-hidden
                        className="size-3.5 shrink-0 text-muted-foreground"
                      />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ))}
                </div>
              </details>
            )}
          </TabsContent>
          {prompt ? (
            <TabsContent
              value="agent-prompt"
              inert={view !== "agent-prompt"}
              data-preview-body-active={view === "agent-prompt"}
              data-preview-body
              className={cn(previewBodyClass, "flex flex-col overflow-hidden", layeredSurfaceBody)}
            >
              <div className={previewGuidanceClass}>
                <p className="text-xs text-muted-foreground">
                  Copy this prompt into your coding agent to reproduce the example in an existing
                  project.
                </p>
                <CopyButton
                  text={prompt}
                  label="Copy agent installation prompt"
                  displayLabel="Copy prompt"
                  className={cn(siteSwitcherGroup, "h-8 shrink-0 gap-1.5 px-2 text-xs")}
                />
              </div>
              <textarea
                readOnly
                value={prompt}
                rows={14}
                aria-label="Agent installation prompt"
                className={cn(
                  "block min-h-0 w-full min-w-0 flex-1 resize-none overflow-auto scroll-fade-y [--scroll-fade-size:12px] focus:[mask-image:none] forced-colors:[mask-image:none] p-4 font-mono text-xs leading-relaxed focus-visible:outline-2 focus-visible:outline-ring",
                  layeredSurfaceBody,
                )}
                data-lenis-prevent-horizontal
              />
            </TabsContent>
          ) : null}
        </Tabs>
      </section>
    </LayeredSurface>
  );
}
