"use client";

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
import { BookOpen, Box, Check, ChevronsUpDown, FileText, FolderOpen } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { getDocumentationSpace, normalizeDocumentationPath } from "../content/content.selection";
import type { DocumentationItem, DocumentationSpace } from "../content/index";

function containsPath(item: DocumentationItem, pathname: string): boolean {
  return item.url === pathname || item.children.some((child) => containsPath(child, pathname));
}

const navRow =
  "flex h-[var(--chrome-row-height)] min-w-0 items-center border-b border-border text-sm transition-colors";

const navLink =
  "hover:bg-secondary/40 hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";

const navLabel = "min-w-0 flex-1 truncate px-3";

// Continue the group icon cell divider through its child rows.
const navChildren =
  "relative ms-[var(--chrome-row-height)] before:pointer-events-none before:absolute before:inset-y-0 before:-start-px before:w-px before:bg-border after:pointer-events-none after:absolute after:bottom-0 after:-start-[var(--chrome-row-height)] after:h-px after:w-[var(--chrome-row-height)] after:bg-border";

function GroupIcon({ children }: { children: ReactNode }) {
  return (
    <span
      className="flex h-full w-[var(--chrome-row-height)] shrink-0 items-center justify-center border-e border-border"
      aria-hidden
    >
      <span className="icon-box icon-box-ghost">{children}</span>
    </span>
  );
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

function NavItem({
  item,
  pathname,
  onNavigate,
}: {
  item: DocumentationItem;
  pathname: string;
  onNavigate: () => void;
}) {
  const active = item.url === pathname;
  const within = containsPath(item, pathname);
  const isParent = item.children.length > 0;
  const row = cn(
    navRow,
    within ? "text-foreground" : "text-muted-foreground",
    active && "bg-secondary/70 font-medium text-link",
    item.url && navLink,
  );
  const content = (
    <>
      {isParent ? (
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
      )}
    </>
  );
  return (
    <li>
      {item.url ? (
        <Link
          href={item.url}
          aria-current={active ? "page" : undefined}
          onClick={onNavigate}
          className={row}
        >
          {content}
        </Link>
      ) : (
        <div className={row}>{content}</div>
      )}
      {isParent && (
        <ul className={navChildren}>
          {item.children.map((child) => (
            <NavItem
              key={child.url ?? child.title}
              item={child}
              pathname={pathname}
              onNavigate={onNavigate}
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
                : "Kit documentation"}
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
        className="flex h-full w-full min-w-0 items-center gap-2.5 bg-background px-3 text-start text-foreground transition-colors hover:bg-secondary/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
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
          {spaces.filter((space) => space.href === "/docs" || space.href === "/kits").map(option)}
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
  const pathname = normalizeDocumentationPath(usePathname());
  const selected = getDocumentationSpace(spaces, pathname);
  if (!selected) return null;
  const links = (
    <div>
      {selected.sections.map((section) => {
        const active = section.links.some((link) => link.url === pathname);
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
        className={cn("hidden min-w-0 border-e border-border", desktopOpen && "lg:block")}
      >
        <nav
          aria-label="Documentation navigation"
          className="sticky top-[var(--site-header-height)] flex max-h-[calc(100dvh-var(--site-header-height))] flex-col"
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
        className="w-[min(21rem,calc(100vw-2rem))] max-w-none gap-0"
        data-lenis-prevent
      >
        <SheetHeader className="shrink-0 border-b px-4 py-4">
          <SheetTitle>Documentation navigation</SheetTitle>
          <SheetDescription className="sr-only">
            Browse documentation and kit pages.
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
