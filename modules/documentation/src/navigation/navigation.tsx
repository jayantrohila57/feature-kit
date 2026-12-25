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
import { useRef } from "react";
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
      className="flex size-8 shrink-0 items-center justify-center rounded-md border bg-background text-link [&_svg]:size-4"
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
            {space.href === "/docs" ? "General guides" : "Kit documentation"}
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
        className="flex w-full min-w-0 items-center gap-2.5 rounded-md border bg-secondary p-2 text-start text-secondary-foreground transition-colors hover:bg-secondary/75 focus-visible:outline-2 focus-visible:outline-ring"
      >
        <SpaceIcon space={selected} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{selected.title}</span>
          <span className="block truncate text-xs text-muted-foreground">
            {selected.href === "/docs" ? "General guides" : "Kit documentation"}
          </span>
        </span>
        <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-52">
        <DropdownMenuGroup>
          <DropdownMenuLabel>General</DropdownMenuLabel>
          {spaces.filter((space) => space.href === "/docs").map(option)}
        </DropdownMenuGroup>
        {spaces.some((space) => space.href !== "/docs") && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>Kits</DropdownMenuLabel>
              {spaces.filter((space) => space.href !== "/docs").map(option)}
            </DropdownMenuGroup>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function DocsNavigation({ spaces }: { spaces: DocumentationSpace[] }) {
  const pathname = usePathname();
  const menuRef = useRef<HTMLDetailsElement>(null);
  const selected =
    spaces.find((space) =>
      space.sections.some((section) => section.links.some((link) => link.url === pathname)),
    ) ??
    spaces.find((space) => space.href !== "/docs" && pathname.startsWith(`${space.href}/`)) ??
    spaces[0];
  if (!selected) return null;
  function closeMobile() {
    if (menuRef.current) menuRef.current.open = false;
  }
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
                  onNavigate={closeMobile}
                />
              ))}
            </ul>
          </section>
        );
      })}
      {spaces.some((space) => space.href !== "/docs") && (
        <section aria-label="Kits">
          <p className="mb-1.5 flex items-center gap-2 px-2.5 text-xs font-semibold text-muted-foreground">
            <Box className="size-3.5" aria-hidden />
            Kits
          </p>
          <ul className="ms-2 space-y-0.5 border-s border-border ps-1.5">
            {spaces
              .filter((space) => space.href !== "/docs")
              .map((space) => (
                <li key={space.href}>
                  <Link
                    href={space.href}
                    onClick={closeMobile}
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
      <aside className="hidden border-e border-border lg:block">
        <nav
          aria-label="Documentation navigation"
          className="sticky top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto pe-4 py-6"
        >
          <div className="mb-6">
            <SpaceSwitcher spaces={spaces} selected={selected} onNavigate={closeMobile} />
          </div>
          {links}
        </nav>
      </aside>
      <div className="space-y-2 border-b border-border py-3 lg:hidden">
        <SpaceSwitcher spaces={spaces} selected={selected} onNavigate={closeMobile} />
        <details ref={menuRef} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-md px-2 py-2 text-sm font-medium [&::-webkit-details-marker]:hidden">
            <span className="inline-flex items-center gap-2">
              <BookOpen className="size-4" aria-hidden /> {selected.title} menu
            </span>
            <ChevronDown
              className="size-4 transition-transform group-open:rotate-180"
              aria-hidden
            />
          </summary>
          <nav aria-label="Mobile documentation navigation" className="mt-2 border-t pt-4">
            {links}
          </nav>
        </details>
      </div>
    </>
  );
}
