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
      <div className="hidden items-center gap-5 sm:flex">
        {siteLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={isActive(link.href) ? "page" : undefined}
            className={cn(
              "text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
              isActive(link.href) && "font-medium text-foreground",
            )}
          >
            {link.title}
          </Link>
        ))}
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon" aria-label="Open site menu" className="sm:hidden" />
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
