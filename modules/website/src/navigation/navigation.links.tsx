"use client";

import { Button } from "@packages/ui/components/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@packages/ui/components/sheet";
import { cn } from "@packages/ui/lib/utils";
import {
  BookOpen,
  Box,
  Component,
  Download,
  GitPullRequest,
  History,
  Home,
  Menu,
  Terminal,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { siteLinks, siteRoutes } from "./navigation.config";

export function SiteNavigationLinks() {
  const pathname = usePathname();
  const activeHref = siteLinks
    .filter((link) => pathname === link.href || pathname.startsWith(`${link.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
  const isActive = (href: string) => activeHref === href;
  return (
    <div className="hidden h-full min-w-0 items-stretch lg:flex">
      {siteLinks.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={isActive(link.href) ? "page" : undefined}
          className={cn(
            "site-nav-item relative inline-flex h-full shrink-0 items-center first:ps-[var(--docs-content-inset)] text-sm font-medium text-foreground transition-colors hover:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
            isActive(link.href) &&
              "text-link after:pointer-events-none after:absolute after:inset-x-[var(--nav-item-inline)] first:after:start-[var(--docs-content-inset)] after:bottom-0 after:h-0.5 after:rounded-full after:bg-current after:content-['']",
          )}
        >
          {link.title}
        </Link>
      ))}
    </div>
  );
}

const mobileLinkGroups = [
  {
    title: "Explore",
    links: [
      { ...siteRoutes.home, icon: Home },
      { ...siteRoutes.kits, icon: Box },
      { ...siteRoutes.components, icon: Component },
    ],
  },
  {
    title: "Get started",
    links: [
      { ...siteRoutes.docs, icon: BookOpen },
      { ...siteRoutes.installation, icon: Download },
      { ...siteRoutes.importer, icon: Terminal },
    ],
  },
  {
    title: "Project",
    links: [
      { ...siteRoutes.changelog, icon: History },
      { ...siteRoutes.contributing, icon: GitPullRequest },
    ],
  },
] as const;

export function SiteMobileMenu() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const selected = mobileLinkGroups
    .flatMap((group) => [...group.links])
    .filter(
      (link) =>
        pathname === link.href || (link.href !== "/" && pathname.startsWith(`${link.href}/`)),
    )
    .sort((a, b) => b.href.length - a.href.length)[0];

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const close = () => setOpen(false);
    const onBreakpointChange = () => {
      if (desktop.matches) close();
    };
    desktop.addEventListener("change", onBreakpointChange);
    window.addEventListener("popstate", close);
    return () => {
      desktop.removeEventListener("change", onBreakpointChange);
      window.removeEventListener("popstate", close);
    };
  }, []);

  return (
    <div
      data-header-mobile-menu
      className="flex h-full aspect-square w-auto shrink-0 items-center justify-center lg:hidden"
    >
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={
            <Button variant="ghost" size="icon" aria-label="Open site menu" className="shrink-0" />
          }
        >
          <Menu className="size-4" aria-hidden />
        </SheetTrigger>
        <SheetContent
          side="right"
          showCloseButton={false}
          className="z-[60] min-w-0 gap-0 bg-background data-[side=right]:h-dvh data-[side=right]:w-full data-[side=right]:sm:max-w-md rtl:data-[side=right]:right-auto rtl:data-[side=right]:left-0"
          data-lenis-prevent
        >
          <SheetHeader className="flex shrink-0 flex-row items-center justify-between gap-3 border-b border-border p-4">
            <div className="min-w-0 space-y-1">
              <SheetTitle className="text-base font-semibold">Site navigation</SheetTitle>
              <SheetDescription>
                Browse Feature Kits, guides, and project resources.
              </SheetDescription>
            </div>
            <SheetClose
              render={
                <Button
                  variant="outline"
                  size="icon-lg"
                  className="shrink-0"
                  aria-label="Close site menu"
                />
              }
            >
              <X aria-hidden />
            </SheetClose>
          </SheetHeader>
          <nav
            aria-label="Mobile site navigation"
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-secondary/20 py-3"
            data-lenis-prevent
          >
            {mobileLinkGroups.map((group) => (
              <section key={group.title} aria-label={group.title} className="mb-5 last:mb-0">
                <h2 className="px-4 pb-2 text-xs font-semibold text-muted-foreground">
                  {group.title}
                </h2>
                <ul className="mx-3 divide-y divide-border">
                  {group.links.map(({ href, title, icon: Icon }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        onClick={() => setOpen(false)}
                        aria-current={
                          selected?.href === href
                            ? pathname === href
                              ? "page"
                              : "location"
                            : undefined
                        }
                        className={cn(
                          "site-nav-item flex min-w-0 cursor-pointer items-center gap-3 text-sm font-medium text-foreground transition-colors hover:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                          selected?.href === href && "bg-secondary/70 text-link",
                        )}
                      >
                        <span
                          className="flex size-7 shrink-0 items-center justify-center text-muted-foreground"
                          aria-hidden
                        >
                          <Icon className="size-4" />
                        </span>
                        <span className="min-w-0 break-words">{title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
    </div>
  );
}
