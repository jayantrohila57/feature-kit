"use client";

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
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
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
    <div className="sticky top-16 z-30 -mx-[var(--site-gutter)] flex h-[var(--docs-bar-height)] min-w-0 items-center gap-3 border-b border-border bg-background px-[var(--site-gutter)] lg:-ms-[var(--docs-header-start)] lg:ps-[var(--docs-header-start)]">
      <Button
        type="button"
        variant="secondary"
        size="icon-lg"
        className="hidden lg:inline-flex"
        aria-label={desktopOpen ? "Collapse documentation sidebar" : "Expand documentation sidebar"}
        aria-expanded={desktopOpen}
        aria-controls="desktop-docs-sidebar"
        title={desktopOpen ? "Collapse sidebar" : "Expand sidebar"}
        onClick={() => onDesktopOpenChange(!desktopOpen)}
      >
        {desktopOpen ? <PanelLeftClose aria-hidden /> : <PanelLeftOpen aria-hidden />}
      </Button>
      <SheetTrigger
        render={
          <Button
            variant="secondary"
            size="icon-lg"
            className="lg:hidden"
            aria-label="Open documentation sidebar"
          />
        }
      >
        <PanelLeftOpen aria-hidden />
      </SheetTrigger>
      <span className="h-5 w-px shrink-0 bg-border" aria-hidden />
      <Breadcrumb aria-label="Documentation breadcrumb" className="min-w-0 flex-1">
        <BreadcrumbList className="flex-nowrap gap-1.5 overflow-hidden sm:gap-2">
          {crumbs.map((crumb, index) => (
            <Fragment key={crumb.href ?? crumb.title}>
              {index > 0 && <BreadcrumbSeparator className="shrink-0" />}
              <BreadcrumbItem className="min-w-0">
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
