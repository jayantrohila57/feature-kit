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
import { getDocumentationSpace, normalizeDocumentationPath } from "../content/content.selection";
import type { DocumentationItem, DocumentationSpace } from "../content/index";

function containsPath(item: DocumentationItem, pathname: string): boolean {
  return item.url === pathname || item.children.some((child) => containsPath(child, pathname));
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
    "flex min-h-8 items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm transition-colors",
    within ? "text-foreground" : "text-muted-foreground",
    active && "bg-primary/10 font-medium text-link",
    item.url &&
      "hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
  );
  const icon = (
    <span
      className={cn(
        "flex size-4 shrink-0 items-center justify-center [&_svg]:size-4",
        active && "text-link",
      )}
      aria-hidden
    >
      {item.icon ?? (isParent ? <FolderOpen /> : <FileText />)}
    </span>
  );
  const content = (
    <>
      {icon}
      <span className="min-w-0 flex-1">{item.title}</span>
      {active && <span className="size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />}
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
        <ul
          className={cn(
            "ms-[18px] mt-0.5 space-y-0.5 border-s border-border ps-2",
            within && "border-primary/40",
          )}
        >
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
    <span
      className="flex size-4 shrink-0 items-center justify-center text-link [&_svg]:size-4"
      aria-hidden
    >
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
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Switch documentation section"
        className="flex h-full w-full min-w-0 items-center gap-2.5 bg-background text-start text-foreground transition-colors hover:bg-secondary/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <SpaceIcon space={selected} />
        <span className="min-w-0 flex-1 truncate text-sm font-medium">{selected.title}</span>
        <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" aria-hidden />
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
    <div className="space-y-5">
      {selected.sections.map((section) => {
        const active = section.links.some((link) => link.url === pathname);
        return (
          <section key={section.title}>
            <p
              className={cn(
                "mb-1.5 flex items-center gap-2 px-2.5 text-xs font-semibold text-muted-foreground",
                active && "text-foreground",
              )}
            >
              {section.icon && (
                <span
                  className="flex size-3.5 items-center justify-center [&_svg]:size-3.5"
                  aria-hidden
                >
                  {section.icon}
                </span>
              )}
              {section.title}
            </p>
            <ul className="ms-2 space-y-0.5 border-s border-border ps-1.5">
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
          <p className="mb-1.5 flex items-center gap-2 px-2.5 text-xs font-semibold text-muted-foreground">
            <Box className="size-3.5" aria-hidden />
            Kits
          </p>
          <ul className="ms-2 space-y-0.5 border-s border-border ps-1.5">
            {spaces
              .filter((space) => space.href.startsWith("/docs/kits/"))
              .map((space) => (
                <li key={space.href}>
                  <Link
                    href={space.href}
                    onClick={onNavigate}
                    aria-current={selected.href === space.href ? "location" : undefined}
                    className={cn(
                      "flex min-h-8 items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
                      selected.href === space.href && "bg-primary/10 font-medium text-link",
                    )}
                  >
                    <span
                      className="flex size-4 shrink-0 items-center justify-center [&_svg]:size-4"
                      aria-hidden
                    >
                      {space.icon ?? <Box />}
                    </span>
                    <span className="min-w-0 flex-1">{space.title}</span>
                    {selected.href === space.href && (
                      <span className="size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
                    )}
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
            className="h-[var(--docs-bar-height)] shrink-0 border-b border-border bg-background ps-[var(--site-gutter)] pe-4"
          >
            <SpaceSwitcher spaces={spaces} selected={selected} onNavigate={onNavigate} />
          </div>
          <div
            className="min-h-0 overflow-y-auto overscroll-contain py-5 ps-[var(--site-gutter)] pe-4"
            data-lenis-prevent
          >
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
          <div className="h-[var(--docs-bar-height)] shrink-0 border-b border-border bg-background px-4">
            <SpaceSwitcher spaces={spaces} selected={selected} onNavigate={onNavigate} />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4" data-lenis-prevent>
            {links}
          </div>
        </nav>
      </SheetContent>
    </>
  );
}
