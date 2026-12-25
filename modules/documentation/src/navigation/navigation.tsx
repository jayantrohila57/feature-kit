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
  BookOpen,
  Box,
  Check,
  ChevronDown,
  ChevronsUpDown,
  FileText,
  FolderOpen,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useId, useState } from "react";
import {
  getDocumentationBreadcrumbs,
  getDocumentationSpace,
  normalizeDocumentationPath,
} from "../content/content.selection";
import type { DocumentationItem, DocumentationSpace } from "../content/index";
import { GroupIcon, navChildren, navLabel, navLink, navRow } from "./navigation.cells";

function containsPath(item: DocumentationItem, pathname: string): boolean {
  return item.url === pathname || item.children.some((child) => containsPath(child, pathname));
}

function NavGroupHeading({
  title,
  icon,
  active,
}: {
  title: string;
  icon?: ReactNode;
  active?: boolean;
}) {
  return (
    <p
      className={cn(
        navRow,
        "bg-secondary/35 font-semibold text-muted-foreground",
        active && "text-foreground",
      )}
    >
      <GroupIcon>{icon ?? <FolderOpen />}</GroupIcon>
      <span className={navLabel}>{title}</span>
    </p>
  );
}

type Expansion = { closed: readonly string[]; toggle: (key: string) => void };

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
  const expanded = within || !expansion.closed.includes(branchKey);
  const row = cn(
    navRow,
    within ? "text-foreground" : "text-muted-foreground",
    group && "bg-secondary/35 font-semibold",
    active && "bg-secondary/70 font-medium text-link",
  );
  const content = isParent ? (
    <>
      <GroupIcon>{item.icon ?? <FolderOpen />}</GroupIcon>
      <span className={navLabel}>{item.title}</span>
    </>
  ) : (
    <span className="flex min-w-0 flex-1 items-center gap-2 px-3">
      <span className="icon-box icon-box-ghost" aria-hidden>
        {item.icon ?? <FileText />}
      </span>
      <span className="min-w-0 flex-1 truncate">{item.title}</span>
    </span>
  );
  return (
    <li>
      <div className={row}>
        {item.url ? (
          <Link
            href={item.url}
            aria-current={active ? "page" : undefined}
            onClick={onNavigate}
            className={cn("flex h-full min-w-0 flex-1 items-center", navLink)}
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
            className="h-full aspect-square shrink-0 rounded-none border-s border-border hover:bg-hover-surface"
            aria-label={`${expanded ? "Collapse" : "Expand"} ${item.title}`}
            aria-expanded={expanded}
            aria-controls={id}
            title={within ? "Current section stays open" : undefined}
            disabled={within}
            onClick={() => expansion.toggle(branchKey)}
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

function SpaceSwitcher({
  spaces,
  selected,
  onNavigate,
}: {
  spaces: DocumentationSpace[];
  selected: DocumentationSpace;
  onNavigate: () => void;
}) {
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
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label="Switch documentation section"
        className="flex h-full w-full min-w-0 items-center gap-2.5 bg-background px-3 text-start text-foreground transition-colors hover:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <SpaceIcon space={selected} />
        <span className="min-w-0 flex-1 truncate text-sm font-medium">{selected.title}</span>
        <span className="icon-box icon-box-ghost text-muted-foreground" aria-hidden>
          <ChevronsUpDown />
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-52">
        <DropdownMenuGroup>
          <DropdownMenuLabel>General</DropdownMenuLabel>
          {spaces.filter((space) => !space.href.startsWith("/docs/kits/")).map(option)}
        </DropdownMenuGroup>
        {spaces.some((space) => space.href.startsWith("/docs/kits/")) && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>Kits</DropdownMenuLabel>
              {spaces.filter((space) => space.href.startsWith("/docs/kits/")).map(option)}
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
  function toggle(key: string) {
    const next = closed.includes(key) ? closed.filter((value) => value !== key) : [...closed, key];
    setClosed(next);
    try {
      sessionStorage.setItem("feature-kit:docs-closed:v1", JSON.stringify(next));
    } catch {
      /* In-memory preference still works. */
    }
  }
  const expansion = { closed, toggle };
  if (!selected) return null;
  const fullTrail = getDocumentationBreadcrumbs(spaces, route)
    .map((crumb) => crumb.title)
    .join(" / ");
  const links = (
    <div>
      <div
        aria-hidden
        className="h-[var(--chrome-row-height)] border-b border-border bg-secondary/20"
      />
      {selected.sections.map((section) => {
        const active = section.links.some((link) => link.url === pathname);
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
          <section key={section.title}>
            <NavGroupHeading
              title={section.title}
              icon={
                section.icon ??
                (section.title === "Overview" || section.title === "Basics" ? (
                  <BookOpen />
                ) : (
                  <FolderOpen />
                ))
              }
              active={active}
            />
            <ul className={navChildren}>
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
      {spaces.some((space) => space.href.startsWith("/docs/kits/")) && (
        <section aria-label="Kits">
          <NavGroupHeading title="Kits" icon={<Box />} />
          <ul className={navChildren}>
            {spaces
              .filter((space) => space.href.startsWith("/docs/kits/"))
              .map((space) => (
                <li key={space.href}>
                  <Link
                    href={space.href}
                    onClick={onNavigate}
                    aria-current={selected.href === space.href ? "location" : undefined}
                    className={cn(
                      navRow,
                      navLink,
                      "text-muted-foreground",
                      selected.href === space.href && "bg-secondary/70 font-medium text-link",
                    )}
                  >
                    <span className="flex min-w-0 flex-1 items-center gap-2 px-3">
                      <span className="icon-box icon-box-ghost" aria-hidden>
                        {space.icon ?? <Box />}
                      </span>
                      <span className="min-w-0 flex-1 truncate">{space.title}</span>
                    </span>
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      )}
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
          className="sticky top-[var(--site-header-height)] flex max-h-[calc(100dvh-var(--site-header-height))] flex-col bg-background"
        >
          <div
            data-docs-switcher
            className="h-[var(--docs-bar-height)] shrink-0 border-b border-border bg-background"
          >
            <SpaceSwitcher spaces={spaces} selected={selected} onNavigate={onNavigate} />
          </div>
          <div className="min-h-0 overflow-y-auto overscroll-contain" data-lenis-prevent>
            {links}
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
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain" data-lenis-prevent>
            {links}
          </div>
        </nav>
      </SheetContent>
    </>
  );
}
