"use client";

import { HeaderActionCell } from "@modules/website/chrome";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@packages/ui/components/breadcrumb";
import { Button } from "@packages/ui/components/button";
import { SheetTrigger } from "@packages/ui/components/sheet";
import { House, ListTree, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";
import {
  getCompactDocumentationBreadcrumbs,
  getDocumentationBreadcrumbs,
} from "../content/content.selection";
import type { DocumentationSpace } from "../content/index";

export function DocsLayoutHeader({
  spaces,
  desktopOpen,
  onDesktopOpenChange,
}: {
  spaces: DocumentationSpace[];
  desktopOpen: boolean;
  onDesktopOpenChange: (open: boolean) => void;
}) {
  const pathname = usePathname();
  const crumbs = getDocumentationBreadcrumbs(spaces, pathname);
  const compact = getCompactDocumentationBreadcrumbs(spaces, pathname);
  function trail(items: typeof crumbs, className: string) {
    return (
      <Breadcrumb aria-label="Documentation breadcrumb" className={className}>
        <BreadcrumbList className="min-w-0 flex-nowrap gap-1.5 overflow-hidden">
          <BreadcrumbItem className="shrink-0">
            <BreadcrumbLink
              className="inline-flex items-center"
              render={<Link href="/" aria-label="Home" />}
            >
              <House aria-hidden className="size-3.5" />
            </BreadcrumbLink>
          </BreadcrumbItem>
          {items.map((crumb, index) => (
            <Fragment key={`${crumb.title}:${crumb.href ?? "current"}`}>
              <BreadcrumbSeparator className="shrink-0" />
              <BreadcrumbItem
                className={
                  index === items.length - 1
                    ? "min-w-0 flex-1"
                    : index === 0
                      ? "min-w-0 shrink-0 max-[359px]:max-w-[40%]"
                      : "min-w-0"
                }
              >
                {index === items.length - 1 ? (
                  <BreadcrumbPage
                    className="block min-w-0 truncate font-medium leading-tight"
                    title={crumb.title}
                  >
                    {crumb.title}
                  </BreadcrumbPage>
                ) : crumb.href ? (
                  <BreadcrumbLink
                    className="truncate"
                    title={crumb.title}
                    render={<Link href={crumb.href} />}
                  >
                    {crumb.title}
                  </BreadcrumbLink>
                ) : (
                  <span className="truncate" title={crumb.title}>
                    {crumb.title}
                  </span>
                )}
              </BreadcrumbItem>
            </Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>
    );
  }
  return (
    <div
      data-docs-sticky-bar
      className="sticky top-[var(--site-header-height)] z-30 flex h-[var(--docs-bar-height)] min-w-0 shrink-0 items-stretch border-b border-border bg-background"
    >
      <HeaderActionCell className="hidden border-e border-border lg:flex">
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          className="aria-expanded:bg-transparent aria-expanded:hover:bg-hover-surface dark:aria-expanded:hover:bg-hover-surface"
          aria-label={
            desktopOpen ? "Collapse documentation sidebar" : "Expand documentation sidebar"
          }
          aria-expanded={desktopOpen}
          aria-controls="desktop-docs-sidebar"
          title={desktopOpen ? "Collapse sidebar" : "Expand sidebar"}
          onClick={() => onDesktopOpenChange(!desktopOpen)}
        >
          {desktopOpen ? (
            <PanelLeftClose aria-hidden className="rtl:-scale-x-100" />
          ) : (
            <PanelLeftOpen aria-hidden className="rtl:-scale-x-100" />
          )}
        </Button>
      </HeaderActionCell>
      <HeaderActionCell className="w-auto aspect-auto lg:hidden">
        <SheetTrigger
          render={
            <Button
              variant="ghost"
              size="sm"
              aria-label="Browse docs"
              className="h-full rounded-none px-2"
            />
          }
        >
          <ListTree aria-hidden /> <span>Browse docs</span>
        </SheetTrigger>
      </HeaderActionCell>
      {trail(compact, "flex min-w-0 flex-1 items-center px-2 lg:hidden")}
      {trail(crumbs, "hidden min-w-0 flex-1 items-center px-3 lg:flex")}
    </div>
  );
}
