"use client";

import { Button } from "@packages/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@packages/ui/components/dropdown-menu";
import {
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@packages/ui/components/sheet";
import { cn } from "@packages/ui/lib/utils";
import {
  AlignLeft,
  Binary,
  BookOpen,
  Box,
  Boxes,
  Calendar,
  CalendarDays,
  CalendarRange,
  Check,
  ChevronDown,
  ChevronsUpDown,
  CircleDollarSign,
  CircleDot,
  FileText,
  FolderOpen,
  Hash,
  Layers,
  Link as LinkIcon,
  ListChecks,
  ListFilter,
  LockKeyhole,
  type LucideIcon,
  Palette,
  PanelTop,
  Puzzle,
  Rows3,
  Search,
  SlidersHorizontal,
  SquareCheck,
  TextCursorInput,
  ToggleLeft,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import {
  getDocumentationBreadcrumbs,
  getDocumentationSpace,
  normalizeDocumentationPath,
} from "../content/content.selection";
import type { DocumentationItem, DocumentationSpace } from "../content/index";
import {
  DotGrid,
  GroupIcon,
  navChildren,
  navIconColumn,
  navLabel,
  navLeafIcon,
  navLink,
  navRow,
  navScrollbar,
  navScrollFade,
  navSelected,
} from "./navigation.cells";

function containsPath(item: DocumentationItem, pathname: string): boolean {
  return item.url === pathname || item.children.some((child) => containsPath(child, pathname));
}

function NavGroupHeading({ title }: { title: string }) {
  return <p className="px-3 py-1.5 text-xs font-semibold text-muted-foreground">{title}</p>;
}

type Expansion = {
  closed: readonly string[];
  currentClosed: readonly string[];
  toggle: (key: string, current: boolean) => void;
};

// A field capability has the same visible icon in every guide and registry
// route. Match the canonical capability rather than inherited generic metadata.
const fieldIcons: Record<string, LucideIcon> = {
  text: TextCursorInput,
  number: Hash,
  textarea: AlignLeft,
  checkbox: SquareCheck,
  "checkbox-group": ListChecks,
  radio: CircleDot,
  switch: ToggleLeft,
  select: ListFilter,
  "searchable-select": Search,
  "toggle-group": Rows3,
  "date-time": Calendar,
  "date-range": CalendarRange,
  quarter: CalendarDays,
  decimal: CircleDollarSign,
  currency: CircleDollarSign,
  code: Binary,
  range: SlidersHorizontal,
  password: LockKeyhole,
  slug: LinkIcon,
  "color-palette": Palette,
  "optional-plugins": Puzzle,
};

function navigationIcon(item: DocumentationItem) {
  const path = item.url ? normalizeDocumentationPath(item.url) : "";
  const field = path.match(
    /^\/kits\/(?:field-kit\/guide\/basic-fields|form-kit\/guide\/fields)\/([^/]+)$/,
  )?.[1];
  const registry = path.match(/^\/kits\/([^/]+)$/)?.[1]?.replace(/-workspace$/, "");
  const fieldName = field ?? (registry?.startsWith("field-") ? registry.slice(6) : undefined);
  const Icon = fieldName ? fieldIcons[fieldName] : undefined;
  if (Icon) return <Icon />;
  if (path === "/components/input") return <TextCursorInput />;
  if (path === "/components/textarea") return <AlignLeft />;
  if (path === "/kits") return <Boxes />;
  if (registry === "field-kit") return <TextCursorInput />;
  if (registry === "form-kit") return <ListChecks />;
  if (registry === "field-kit-core") return <Layers />;
  if (registry?.endsWith("-config") || path.endsWith("/configuration"))
    return <SlidersHorizontal />;
  if (registry === "form-kit-layout") return <PanelTop />;
  if (item.icon) return item.icon;
  return item.children.length ? <FolderOpen /> : <FileText />;
}

function NavItem({
  item,
  pathname,
  onNavigate,
  expansion,
  branchKey,
  group = false,
}: {
  item: DocumentationItem;
  pathname: string;
  onNavigate: () => void;
  expansion: Expansion;
  branchKey: string;
  group?: boolean;
}) {
  const id = useId();
  const active = item.url === pathname;
  const within = containsPath(item, pathname);
  const isParent = item.children.length > 0;
  const expanded = !(within ? expansion.currentClosed : expansion.closed).includes(branchKey);
  const row = cn(
    navRow,
    within ? "text-foreground" : "text-muted-foreground",
    group && "font-semibold",
    active && "font-medium text-link",
  );
  const icon = navigationIcon(item);
  const content = isParent ? (
    <>
      <GroupIcon>{icon}</GroupIcon>
      <span className={navLabel}>{item.title}</span>
    </>
  ) : (
    <>
      <span className={navLeafIcon} aria-hidden>
        {icon}
      </span>
      <span className={navLabel}>{item.title}</span>
    </>
  );
  return (
    <li>
      <div className={row}>
        {item.url ? (
          <Link
            href={item.url}
            aria-current={active ? "page" : undefined}
            onClick={onNavigate}
            className={cn(
              "site-nav-item flex h-full min-w-0 flex-1 items-center ps-0",
              navLink,
              active && navSelected,
            )}
          >
            {content}
          </Link>
        ) : (
          <div className="flex h-full min-w-0 flex-1 items-center">{content}</div>
        )}
        {isParent && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-full aspect-square shrink-0 hover:bg-hover-surface"
            aria-label={`${expanded ? "Collapse" : "Expand"} ${item.title}`}
            aria-expanded={expanded}
            aria-controls={id}
            onClick={() => expansion.toggle(branchKey, within)}
          >
            <ChevronDown
              className={cn("size-4 transition-transform", expanded && "rotate-180")}
              aria-hidden
            />
          </Button>
        )}
      </div>
      {isParent && (
        <ul id={id} hidden={!expanded} className={navChildren}>
          {item.children.map((child) => (
            <NavItem
              key={child.url ?? child.title}
              item={child}
              pathname={pathname}
              onNavigate={onNavigate}
              expansion={expansion}
              branchKey={`${branchKey}/${child.url ?? child.title}`}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

function SpaceIcon({ space }: { space: DocumentationSpace }) {
  return (
    <span className="icon-box icon-box-ghost text-link" aria-hidden>
      {space.icon ?? (space.href === "/docs" ? <BookOpen /> : <Box />)}
    </span>
  );
}

export function SpaceSwitcher({
  spaces,
  selected,
  onNavigate,
}: {
  spaces: DocumentationSpace[];
  selected: DocumentationSpace;
  onNavigate: () => void;
}) {
  const inKitScope = selected.href === "/kits" || selected.href.startsWith("/kits/");
  const peerPaths = ["/docs", "/components", "/kits", "/import"];
  const peers = peerPaths.flatMap((href) => spaces.filter((space) => space.href === href));
  const guides = inKitScope ? spaces.filter((space) => space.href.startsWith("/kits/")) : [];
  function option(space: DocumentationSpace) {
    return (
      <DropdownMenuItem
        key={space.href}
        className="min-h-11 gap-2"
        render={<Link href={space.href} onClick={onNavigate} />}
      >
        <SpaceIcon space={space} />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{space.title}</span>
          <span className="block truncate text-[11px] text-muted-foreground">
            {space.href === "/docs"
              ? "General guides"
              : space.href === "/kits"
                ? "Installable capabilities"
                : space.description}
          </span>
        </span>
        {selected.href === space.href && (
          <Check className="size-4 text-link" aria-label="Selected" />
        )}
      </DropdownMenuItem>
    );
  }
  const title = (
    <>
      <span className={navIconColumn}>
        <SpaceIcon space={selected} />
      </span>
      <span className={cn(navLabel, "text-sm font-medium")}>{selected.title}</span>
    </>
  );
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label="Switch documentation section"
        className="flex h-full w-full min-w-0 items-center bg-background text-start text-foreground transition-colors hover:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        {title}
        <span
          className="flex h-full w-8 shrink-0 items-center justify-center text-muted-foreground"
          aria-hidden
        >
          <ChevronsUpDown className="size-3.5" />
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent layered align="start" className="min-w-52">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Explore</DropdownMenuLabel>
          {peers.map(option)}
        </DropdownMenuGroup>
        {guides.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>Kit guides</DropdownMenuLabel>
              {guides.map(option)}
            </DropdownMenuGroup>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function DocsNavigation({
  spaces,
  desktopOpen,
  onNavigate,
}: {
  spaces: DocumentationSpace[];
  desktopOpen: boolean;
  onNavigate: () => void;
}) {
  const route = usePathname();
  const pathname = normalizeDocumentationPath(route);
  const selected = getDocumentationSpace(spaces, pathname);
  const [closed, setClosed] = useState<string[]>([]);
  const [currentBranch, setCurrentBranch] = useState<{ pathname: string; closed: string[] }>({
    pathname,
    closed: [],
  });
  useEffect(() => {
    // Entering a different route reveals its current ancestors by default.
    // An explicit disclosure action can still hide them while viewing it.
    setCurrentBranch({ pathname, closed: [] });
  }, [pathname]);
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(
        sessionStorage.getItem("feature-kit:docs-closed:v1") ?? "[]",
      );
      if (Array.isArray(saved))
        setClosed(saved.filter((value): value is string => typeof value === "string"));
    } catch {
      /* Storage may be unavailable. */
    }
  }, []);
  function toggle(key: string, current: boolean) {
    if (current) {
      setCurrentBranch((previous) => {
        const keys = previous.pathname === pathname ? previous.closed : [];
        return {
          pathname,
          closed: keys.includes(key) ? keys.filter((value) => value !== key) : [...keys, key],
        };
      });
      return;
    }
    const next = closed.includes(key) ? closed.filter((value) => value !== key) : [...closed, key];
    setClosed(next);
    try {
      sessionStorage.setItem("feature-kit:docs-closed:v1", JSON.stringify(next));
    } catch {
      /* In-memory preference still works. */
    }
  }
  const expansion = {
    closed,
    currentClosed: currentBranch.pathname === pathname ? currentBranch.closed : [],
    toggle,
  };
  if (!selected) return null;
  const fullTrail = getDocumentationBreadcrumbs(spaces, route)
    .map((crumb) => crumb.title)
    .join(" / ");
  const links = (
    <div className="shrink-0 border-b border-border py-2 [&>*+*]:mt-2 [&>*+*]:border-t [&>*+*]:border-border [&>*+*]:pt-2">
      {selected.sections.map((section) => {
        const branchKey = `${selected.href}:${section.title}`;
        if (section.url) {
          return (
            <ul key={section.url}>
              <NavItem
                item={{
                  title: section.title,
                  url: section.url,
                  icon: section.icon,
                  children: section.items,
                }}
                pathname={pathname}
                onNavigate={onNavigate}
                expansion={expansion}
                branchKey={branchKey}
                group
              />
            </ul>
          );
        }
        return (
          <section key={section.title} aria-label={section.title}>
            <NavGroupHeading title={section.title} />
            <ul>
              {section.items.map((item) => (
                <NavItem
                  key={item.url ?? item.title}
                  item={item}
                  pathname={pathname}
                  onNavigate={onNavigate}
                  expansion={expansion}
                  branchKey={`${branchKey}/${item.url ?? item.title}`}
                />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
  return (
    <>
      <aside
        id="desktop-docs-sidebar"
        className={cn(
          "hidden min-w-0 border-e border-border bg-secondary/40",
          desktopOpen && "lg:block",
        )}
      >
        <nav
          aria-label="Documentation navigation"
          className="sticky top-[var(--site-header-height)] flex h-full max-h-[calc(100dvh-var(--site-header-height))] flex-col bg-background"
        >
          <div
            data-docs-switcher
            className="h-[var(--docs-bar-height)] shrink-0 border-b border-border bg-background"
          >
            <SpaceSwitcher spaces={spaces} selected={selected} onNavigate={onNavigate} />
          </div>
          <div
            className={cn(
              "flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain overscroll-y-auto!",
              navScrollbar,
              navScrollFade,
            )}
            data-docs-nav-scroll
            data-lenis-prevent
          >
            {links}
            <DotGrid />
          </div>
        </nav>
      </aside>
      <SheetContent
        side="left"
        className="z-[60] min-w-0 gap-0 bg-background data-[side=left]:h-dvh data-[side=left]:w-full data-[side=left]:sm:max-w-md rtl:data-[side=left]:right-0 rtl:data-[side=left]:left-auto"
        data-lenis-prevent
      >
        <SheetHeader className="shrink-0 border-b px-4 py-4">
          <SheetTitle>Browse docs</SheetTitle>
          <SheetDescription className="pe-8 break-words">
            {fullTrail || selected.title}
          </SheetDescription>
        </SheetHeader>
        <nav
          aria-label="Mobile documentation navigation"
          className="flex min-h-0 flex-1 flex-col"
          data-lenis-prevent
        >
          <div className="h-[var(--docs-bar-height)] shrink-0 border-b border-border bg-background">
            <SpaceSwitcher spaces={spaces} selected={selected} onNavigate={onNavigate} />
          </div>
          <div
            className={cn(
              "flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain",
              navScrollbar,
              navScrollFade,
            )}
            data-docs-nav-scroll
            data-lenis-prevent
          >
            {links}
            <DotGrid />
          </div>
        </nav>
      </SheetContent>
    </>
  );
}
