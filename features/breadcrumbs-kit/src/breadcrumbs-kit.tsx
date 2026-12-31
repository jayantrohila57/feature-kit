"use client";

import { Home, MoreHorizontal, Slash } from "lucide-react";
import { Fragment, type MouseEvent, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type BreadcrumbEntry = {
  id: string;
  label: string;
  href?: string;
  icon?: ReactNode;
  iconOnly?: boolean;
  count?: number;
  countLabel?: string;
  badge?: {
    label: string;
    variant?: "default" | "secondary" | "outline" | "destructive";
    accessibleLabel?: string;
  };
};

export type BreadcrumbsProps = {
  items: readonly BreadcrumbEntry[];
  home?: { href: string; label: string; icon?: ReactNode };
  maxVisible?: number;
  label?: string;
  overflowLabel?: string;
  separator?: ReactNode;
  className?: string;
  onNavigate?: (href: string) => void;
};

function navigate(
  event: MouseEvent<HTMLAnchorElement>,
  href: string,
  onNavigate?: (href: string) => void,
) {
  if (
    !onNavigate ||
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return;
  event.preventDefault();
  onNavigate(href);
}

function EntryLabel({ item }: { item: BreadcrumbEntry }) {
  return (
    <>
      {item.icon && (
        <span aria-hidden="true" className="shrink-0 [&>svg]:size-3.5">
          {item.icon}
        </span>
      )}
      <span className={item.iconOnly ? "sr-only" : "max-w-40 truncate sm:max-w-56"}>
        {item.label}
      </span>
      {typeof item.count === "number" && Number.isFinite(item.count) && (
        <span className="inline-flex shrink-0 min-w-4 h-4 items-center justify-center rounded-sm bg-muted px-1 text-[0.625rem] leading-none tabular-nums text-muted-foreground">
          <span aria-hidden="true">{item.count}</span>
          <span className="sr-only">{item.countLabel ?? String(item.count)}</span>
        </span>
      )}
      {item.badge && (
        <Badge variant={item.badge.variant ?? "secondary"} className="h-4 px-1.5 py-0">
          <span aria-hidden="true">{item.badge.label}</span>
          <span className="sr-only">{item.badge.accessibleLabel ?? item.badge.label}</span>
        </Badge>
      )}
    </>
  );
}

export function BreadcrumbTrail({
  items,
  home,
  maxVisible = 4,
  label = "Breadcrumb",
  overflowLabel = "More ancestors",
  separator,
  className,
  onNavigate,
}: BreadcrumbsProps) {
  const all: BreadcrumbEntry[] = home
    ? [
        {
          id: "__home",
          label: home.label,
          href: home.href,
          icon: home.icon ?? <Home />,
          iconOnly: true,
        },
        ...items,
      ]
    : [...items];
  const limit = Number.isFinite(maxVisible) ? Math.max(3, Math.floor(maxVisible)) : 4;
  const collapsed = all.length > limit;
  const hidden = collapsed ? all.slice(1, all.length - (limit - 2)) : [];
  const first = all[0];
  if (!first) return null;
  const visible = collapsed ? [first, ...all.slice(-(limit - 2))] : all;
  return (
    <Breadcrumb aria-label={label} className={className}>
      <BreadcrumbList className="min-w-0 gap-1.5">
        {visible.map((item, index) => {
          const current = index === visible.length - 1;
          return (
            <Fragment key={item.id}>
              {index > 0 && <BreadcrumbSeparator>{separator ?? <Slash />}</BreadcrumbSeparator>}
              {index === 1 && collapsed && (
                <>
                  <BreadcrumbItem>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button variant="ghost" size="icon-sm" aria-label={overflowLabel} />
                        }
                      >
                        <MoreHorizontal />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start">
                        {hidden.map((ancestor) =>
                          ancestor.href ? (
                            <DropdownMenuItem
                              key={ancestor.id}
                              render={
                                <a
                                  href={ancestor.href}
                                  onClick={(event) =>
                                    navigate(event, ancestor.href ?? "", onNavigate)
                                  }
                                />
                              }
                            >
                              <EntryLabel item={ancestor} />
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem key={ancestor.id} disabled>
                              <EntryLabel item={ancestor} />
                            </DropdownMenuItem>
                          ),
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator>{separator ?? <Slash />}</BreadcrumbSeparator>
                </>
              )}
              <BreadcrumbItem className="min-w-0">
                {current ? (
                  <BreadcrumbPage className="inline-flex min-w-0 items-center gap-1">
                    <EntryLabel item={item} />
                  </BreadcrumbPage>
                ) : item.href ? (
                  <BreadcrumbLink
                    href={item.href}
                    onClick={(event) => navigate(event, item.href ?? "", onNavigate)}
                    className="inline-flex min-w-0 items-center gap-1 rounded-sm focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <EntryLabel item={item} />
                  </BreadcrumbLink>
                ) : (
                  <span className="inline-flex min-w-0 items-center gap-1">
                    <EntryLabel item={item} />
                  </span>
                )}
              </BreadcrumbItem>
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export const BreadcrumbsKit = { Trail: BreadcrumbTrail };
