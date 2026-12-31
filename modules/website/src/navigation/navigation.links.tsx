"use client";

import { Button } from "@packages/ui/components/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@packages/ui/components/collapsible";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@packages/ui/components/navigation-menu";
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
  ArrowRight,
  BookOpen,
  Box,
  ChevronDown,
  Coins,
  Component,
  Home,
  Menu,
  Terminal,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LayeredSurface, layeredSurfaceInner } from "../catalog/catalog.layered-surface";
import { siteLinks, siteRoutes } from "./navigation.config";
import { siteNavigationGroups } from "./navigation.groups";

const topLink =
  "site-nav-item relative inline-flex h-full shrink-0 items-center rounded-none text-sm font-medium text-foreground transition-colors hover:bg-hover-surface focus-visible:outline-solid! focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";
const activeLine =
  "text-link after:pointer-events-none after:absolute after:inset-x-[var(--nav-item-inline)] after:bottom-0 after:h-0.5 after:rounded-full after:bg-current after:content-['']";

export function SiteNavigationLinks() {
  const pathname = usePathname();
  const activeHref = siteLinks
    .filter((link) => pathname === link.href || pathname.startsWith(`${link.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
  return (
    <NavigationMenu
      key={pathname}
      delay={90}
      closeDelay={150}
      render={<div />}
      className="hidden h-full min-w-0 max-w-none flex-none justify-start lg:flex"
    >
      <NavigationMenuList className="h-full flex-none items-stretch justify-start">
        {siteLinks.map((link, index) => {
          const groups = siteNavigationGroups[link.href];
          const active = activeHref === link.href;
          const className = cn(
            topLink,
            index === 0 && "ps-[var(--docs-content-inset)]",
            active && activeLine,
            index === 0 && active && "after:start-[var(--docs-content-inset)]",
          );
          return (
            <NavigationMenuItem
              key={link.href}
              value={link.href}
              className="flex h-full items-stretch"
            >
              {groups ? (
                <>
                  <NavigationMenuTrigger
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      className,
                      "w-auto gap-0 px-[var(--nav-item-inline)] py-0 focus-visible:ring-0 focus-visible:outline-2 [&>svg]:size-3",
                      index === 0 && "ps-[var(--docs-content-inset)]",
                    )}
                  >
                    {link.title}
                  </NavigationMenuTrigger>
                  <NavigationMenuContent
                    data-site-header-menu={link.href}
                    className="p-0 [nav:has(&)]:bg-transparent! [nav:has(&)]:ring-0! [nav:has(&)]:shadow-none!"
                  >
                    <LayeredSurface className="my-0">
                      <div
                        className={cn(
                          layeredSurfaceInner,
                          link.href === "/components"
                            ? "w-[min(38rem,calc(100vw-3rem))]"
                            : "w-[min(34rem,calc(100vw-3rem))]",
                        )}
                      >
                        <div
                          className="max-h-[min(70dvh,35rem)] overflow-y-auto supports-[animation-timeline:scroll()]:scroll-fade-y scroll-fade-3 [--scroll-fade-reveal:32px] p-3 focus-visible:scroll-fade-none has-[:focus-visible]:scroll-fade-none forced-colors:scroll-fade-none"
                          data-lenis-prevent
                        >
                          <div className="grid grid-cols-2 items-start gap-3">
                            {(link.href === "/components"
                              ? [groups.slice(0, 3), groups.slice(3)]
                              : link.href === "/kits"
                                ? [groups.slice(0, 2), groups.slice(2)]
                                : groups.map((group) => [group])
                            ).map((column) => (
                              <div
                                key={column.map((group) => group.title).join("/")}
                                className="min-w-0 space-y-3"
                              >
                                {column.map((group) => (
                                  <section
                                    key={group.title}
                                    aria-label={group.title}
                                    className="min-w-0"
                                  >
                                    <p className="px-2 pb-1 text-xs font-semibold text-muted-foreground">
                                      {group.title}
                                    </p>
                                    <ul>
                                      {group.links.map((entry) => (
                                        <li key={entry.href}>
                                          <NavigationMenuLink
                                            render={<Link href={entry.href} />}
                                            aria-current={
                                              pathname === entry.href ? "page" : undefined
                                            }
                                            className={cn(
                                              "group/menu-link flex min-h-12 items-center gap-2 rounded-md px-2 py-2 text-sm font-medium text-foreground hover:bg-hover-surface focus-visible:outline-solid! focus-visible:outline-2! focus-visible:-outline-offset-2! focus-visible:outline-ring!",
                                              pathname === entry.href && "text-link",
                                            )}
                                          >
                                            <entry.icon
                                              aria-hidden
                                              className="size-4 shrink-0 text-link"
                                            />
                                            <span className="min-w-0 flex-1">
                                              <span className="block text-sm font-medium leading-snug">
                                                {entry.title}
                                              </span>
                                              <span className="mt-0.5 block text-xs font-normal leading-snug text-muted-foreground">
                                                {entry.description}
                                              </span>
                                            </span>
                                            <ArrowRight
                                              aria-hidden
                                              className="size-3 shrink-0 text-muted-foreground rtl:rotate-180"
                                            />
                                          </NavigationMenuLink>
                                        </li>
                                      ))}
                                    </ul>
                                  </section>
                                ))}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </LayeredSurface>
                  </NavigationMenuContent>
                </>
              ) : (
                <NavigationMenuLink
                  render={<Link href={link.href} />}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    className,
                    "rounded-none p-0 px-[var(--nav-item-inline)] text-sm focus-visible:ring-0",
                  )}
                >
                  {link.title}
                </NavigationMenuLink>
              )}
            </NavigationMenuItem>
          );
        })}
      </NavigationMenuList>
    </NavigationMenu>
  );
}

const mobileLinks = [
  { ...siteRoutes.home, icon: Home },
  { ...siteRoutes.docs, icon: BookOpen },
  { ...siteRoutes.components, icon: Component },
  { ...siteRoutes.kits, icon: Box },
  { ...siteRoutes.importer, icon: Terminal },
  { ...siteRoutes.pricing, icon: Coins },
] as const;

export function SiteMobileMenu() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const selected = [...mobileLinks]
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
      className="flex h-full w-[var(--chrome-row-height)] shrink-0 items-center justify-center lg:hidden"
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
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain supports-[animation-timeline:scroll()]:scroll-fade-y scroll-fade-3 [--scroll-fade-reveal:32px] bg-secondary/20 py-3 focus-visible:scroll-fade-none has-[:focus-visible]:scroll-fade-none forced-colors:scroll-fade-none"
            data-lenis-prevent
          >
            <ul className="mx-3 divide-y divide-border">
              {mobileLinks.map(({ href, title, icon: Icon }) => {
                const groups = siteNavigationGroups[href];
                const active = selected?.href === href;
                return (
                  <li key={href}>
                    <Collapsible defaultOpen={active}>
                      <div className="flex items-stretch">
                        <Link
                          href={href}
                          onClick={() => setOpen(false)}
                          aria-current={
                            active ? (pathname === href ? "page" : "location") : undefined
                          }
                          className={cn(
                            "site-nav-item flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-sm font-medium text-foreground transition-colors hover:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                            active && "bg-secondary/70 text-link",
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
                        {groups && (
                          <CollapsibleTrigger
                            aria-label={`Toggle ${title} links`}
                            className="group flex min-h-11 w-11 shrink-0 items-center justify-center text-muted-foreground hover:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                          >
                            <ChevronDown
                              aria-hidden
                              className="size-4 transition-transform group-data-panel-open:rotate-180"
                            />
                          </CollapsibleTrigger>
                        )}
                      </div>
                      {groups && (
                        <CollapsibleContent className="space-y-2 pb-3 ps-11 pe-2">
                          {groups.map((group) => {
                            const links = group.links.filter((entry) => entry.href !== href);
                            if (!links.length) return null;
                            return (
                              <section key={group.title} aria-label={group.title}>
                                <p className="px-3 pb-1 text-xs font-semibold text-muted-foreground">
                                  {group.title}
                                </p>
                                <ul>
                                  {links.map((entry) => (
                                    <li key={entry.href}>
                                      <Link
                                        href={entry.href}
                                        onClick={() => setOpen(false)}
                                        aria-current={pathname === entry.href ? "page" : undefined}
                                        className={cn(
                                          "site-nav-item flex min-w-0 items-center gap-2 text-sm text-foreground hover:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                                          pathname === entry.href && "text-link",
                                        )}
                                      >
                                        <entry.icon
                                          aria-hidden
                                          className="size-4 shrink-0 text-link"
                                        />
                                        <span className="min-w-0 flex-1">
                                          <span className="block text-sm font-medium leading-snug">
                                            {entry.title}
                                          </span>
                                          <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
                                            {entry.description}
                                          </span>
                                        </span>
                                        <ArrowRight
                                          aria-hidden
                                          className="size-3 shrink-0 text-muted-foreground rtl:rotate-180"
                                        />
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              </section>
                            );
                          })}
                        </CollapsibleContent>
                      )}
                    </Collapsible>
                  </li>
                );
              })}
            </ul>
          </nav>
        </SheetContent>
      </Sheet>
    </div>
  );
}
