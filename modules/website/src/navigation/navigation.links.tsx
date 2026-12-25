"use client";

import { Button } from "@packages/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@packages/ui/components/dropdown-menu";
import { cn } from "@packages/ui/lib/utils";
import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteLinks, siteRoutes } from "./navigation.config";

export function SiteNavigationLinks() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
  return (
    <div className="hidden h-full min-w-0 items-stretch md:flex">
      {siteLinks.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={isActive(link.href) ? "page" : undefined}
          className={cn(
            "inline-flex h-full shrink-0 items-center border-e border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring lg:px-[var(--site-gutter)]",
            isActive(link.href) && "bg-secondary/70 text-link",
          )}
        >
          {link.title}
        </Link>
      ))}
    </div>
  );
}

export function SiteMobileMenu() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
  return (
    <div
      data-header-mobile-menu
      className="flex h-full aspect-square w-auto shrink-0 items-center justify-center border-e border-border md:hidden"
    >
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon" aria-label="Open site menu" className="shrink-0" />
          }
        >
          <Menu className="size-4" aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-40">
          {[siteRoutes.home, ...siteLinks].map((link) => (
            <DropdownMenuItem
              key={link.href}
              render={
                <Link href={link.href} aria-current={isActive(link.href) ? "page" : undefined} />
              }
            >
              {link.title}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
