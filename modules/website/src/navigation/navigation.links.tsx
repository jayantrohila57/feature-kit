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
    <>
      <div className="hidden h-full min-w-0 items-center gap-1 md:flex">
        {siteLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={isActive(link.href) ? "page" : undefined}
            className={cn(
              "inline-flex h-8 shrink-0 items-center rounded-md px-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
              isActive(link.href) && "bg-secondary font-medium text-foreground",
            )}
          >
            {link.title}
          </Link>
        ))}
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon" aria-label="Open site menu" className="md:hidden" />
          }
        >
          <Menu className="size-4" aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="min-w-40">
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
    </>
  );
}
