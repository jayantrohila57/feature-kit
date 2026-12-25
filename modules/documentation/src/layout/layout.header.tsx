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
import { ChevronsLeft, ChevronsRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";
import { getDocumentationBreadcrumbs } from "../content/content.selection";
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
  return (
    <div className="sticky top-[var(--site-header-height)] z-30 flex h-[var(--docs-bar-height)] min-w-0 shrink-0 items-stretch border-b border-border bg-background">
      <HeaderActionCell className="hidden lg:flex">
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
          {desktopOpen ? <ChevronsLeft aria-hidden /> : <ChevronsRight aria-hidden />}
        </Button>
      </HeaderActionCell>
      <HeaderActionCell className="lg:hidden">
        <SheetTrigger
          render={<Button variant="ghost" size="icon-lg" aria-label="Open documentation sidebar" />}
        >
          <ChevronsRight aria-hidden />
        </SheetTrigger>
      </HeaderActionCell>
      <Breadcrumb
        aria-label="Documentation breadcrumb"
        className="flex min-w-0 flex-1 items-center px-3 lg:px-[var(--site-gutter)]"
      >
        <BreadcrumbList className="min-w-0 flex-nowrap gap-1.5 overflow-hidden sm:gap-2">
          {crumbs.map((crumb, index) => (
            <Fragment key={crumb.href ?? crumb.title}>
              {index > 0 && (
                <BreadcrumbSeparator
                  className={index < crumbs.length - 1 ? "hidden shrink-0 sm:flex" : "shrink-0"}
                />
              )}
              <BreadcrumbItem
                className={
                  index === crumbs.length - 1
                    ? "min-w-0 flex-1"
                    : index === 0
                      ? "min-w-0 shrink-0"
                      : "hidden min-w-0 sm:inline-flex"
                }
              >
                {index === crumbs.length - 1 ? (
                  <BreadcrumbPage className="truncate font-medium" title={crumb.title}>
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
    </div>
  );
}
