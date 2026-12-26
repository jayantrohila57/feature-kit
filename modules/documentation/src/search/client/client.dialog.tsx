"use client";

import {
  LayeredSurface,
  layeredSurfaceBody,
  layeredSurfaceHeader,
  layeredSurfaceInner,
} from "@modules/website/catalog";
import { siteRoutes } from "@modules/website/navigation";
import { Button } from "@packages/ui/components/button";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@packages/ui/components/command";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@packages/ui/components/dialog";
import { cn } from "@packages/ui/lib/utils";
import {
  ArrowRight,
  BookOpen,
  Box,
  Component,
  Download,
  FileText,
  Hash,
  Search,
  Tag,
  Terminal,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { SearchResponse } from "../search.types";

const suggestedGroups = [
  {
    title: "Start here",
    items: [
      {
        url: siteRoutes.docs.href,
        title: "Introduction",
        description: "Learn how Feature Kit is organized.",
        icon: BookOpen,
      },
      {
        url: siteRoutes.installation.href,
        title: siteRoutes.installation.title,
        description: "Set up and install only the source you need.",
        icon: Download,
      },
    ],
  },
  {
    title: "Explore capabilities",
    items: [
      {
        url: "/kits/field-kit/guide",
        title: "Field Kit",
        description: "Reusable controls, field types and plugins.",
        icon: Box,
      },
      {
        url: "/kits/form-kit/guide",
        title: "Form Kit",
        description: "Validation, form state and submission workflows.",
        icon: Box,
      },
      {
        url: siteRoutes.components.href,
        title: siteRoutes.components.title,
        description: "Explore the UI primitives used by the kits.",
        icon: Component,
      },
    ],
  },
  {
    title: "Project",
    items: [
      {
        url: siteRoutes.importer.href,
        title: siteRoutes.importer.title,
        description: "Generate project-specific installation commands.",
        icon: Terminal,
      },
      {
        url: siteRoutes.pricing.href,
        title: siteRoutes.pricing.title,
        description: "Free forever, with optional sponsorship.",
        icon: Tag,
      },
    ],
  },
] as const;

const pageItemClass =
  "min-h-[var(--chrome-row-height)] gap-0 rounded-none p-0 in-data-[slot=dialog-content]:rounded-none [&>svg:last-child]:hidden";

export function DocsHeaderSearch() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [search, onSearchChange] = useState("");
  const [result, setResult] = useState<SearchResponse>();
  const [failedQuery, setFailedQuery] = useState<string>();
  const items = result?.query === search ? result.items : [];
  const error = failedQuery === search;
  const isLoading = Boolean(search.trim() && result?.query !== search && !error);
  useEffect(() => {
    if (!open || !search.trim()) return;
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?query=${encodeURIComponent(search)}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Search unavailable");
        const data: SearchResponse = await response.json();
        if (!controller.signal.aborted) {
          setResult(data);
          setFailedQuery(undefined);
        }
      } catch {
        if (!controller.signal.aborted) setFailedQuery(search);
      }
    }, 120);
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [open, search]);
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
  function select(url: string) {
    if (
      !/^\/(?:docs|components|kits\/(?:form-kit|field-kit)\/guide)(?:\/|#|$)/.test(url) &&
      !/^\/(?:pricing|import)(?:#|$)/.test(url)
    )
      return;
    setOpen(false);
    router.push(url);
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            aria-label="Search documentation"
            className="min-w-0 gap-1.5 lg:w-full lg:justify-start"
          />
        }
      >
        <Search className="size-4" aria-hidden />
        <span className="hidden min-w-0 flex-1 truncate text-start lg:inline">Search</span>
      </DialogTrigger>
      <DialogContent
        initialFocus={inputRef}
        className="top-[6dvh] flex max-h-[88dvh] translate-y-0 flex-col gap-0 overflow-hidden border-0 bg-transparent p-0 ring-0 sm:max-w-2xl"
        showCloseButton={false}
      >
        <LayeredSurface className="my-0 flex min-h-0 flex-col">
          <div className={cn(layeredSurfaceInner, "flex min-h-0 flex-col")}>
            <div
              className={cn(
                layeredSurfaceHeader,
                "flex min-h-[var(--chrome-row-height)] shrink-0 items-stretch border-b border-border",
              )}
            >
              <span className="chrome-icon-cell" aria-hidden>
                <Search className="size-4 text-link" />
              </span>
              <DialogTitle className="flex min-w-0 flex-1 items-center px-3">
                Search Feature Kit
              </DialogTitle>
              <div className="chrome-icon-cell">
                <DialogClose
                  render={<Button variant="ghost" size="icon" aria-label="Close search" />}
                >
                  <X aria-hidden />
                </DialogClose>
              </div>
            </div>
            <DialogDescription className="sr-only">
              Search pages and headings, or choose a suggested resource.
            </DialogDescription>
            <Command
              className="min-h-0 flex-1 rounded-none p-0"
              shouldFilter={false}
              label="Search documentation"
            >
              <div
                className={cn(
                  layeredSurfaceHeader,
                  "shrink-0 border-b border-border px-2 pt-2 pb-3 sm:px-3",
                  "[&_[data-slot=input-group]]:bg-[var(--site-panel-header)]! [&_[data-slot=input-group]:focus-within]:border-ring [&_[data-slot=input-group]:focus-within]:ring-1 [&_[data-slot=input-group]:focus-within]:ring-ring",
                )}
              >
                <CommandInput
                  ref={inputRef}
                  value={search}
                  onValueChange={onSearchChange}
                  placeholder="Search documentation..."
                  maxLength={200}
                  className="text-sm"
                />
              </div>
              <CommandList
                className={cn(
                  layeredSurfaceBody,
                  "min-h-0 max-h-none flex-1 divide-y divide-border overflow-y-auto supports-[animation-timeline:scroll()]:scroll-fade-y scroll-fade-3 [--scroll-fade-reveal:32px] focus-visible:scroll-fade-none has-[:focus-visible]:scroll-fade-none forced-colors:scroll-fade-none",
                )}
                data-lenis-prevent
              >
                {isLoading ? (
                  <p role="status" className="p-3 text-sm text-muted-foreground">
                    Searching...
                  </p>
                ) : error ? (
                  <p role="alert" className="p-3 text-sm text-destructive">
                    Search unavailable.
                  </p>
                ) : !search.trim() ? (
                  <>
                    <p className="px-3 pt-3 pb-1 text-xs text-muted-foreground">Type to search.</p>
                    {suggestedGroups.map((group) => (
                      <CommandGroup
                        key={group.title}
                        heading={group.title}
                        className="p-0"
                        aria-label={group.title}
                      >
                        {group.items.map(({ url, title, description, icon: Icon }) => (
                          <CommandItem
                            key={url}
                            value={url}
                            data-search-suggestion={url}
                            onSelect={() => select(url)}
                            className={pageItemClass}
                          >
                            <span className="chrome-icon-cell text-link" aria-hidden>
                              <Icon className="size-4" />
                            </span>
                            <span className="flex min-w-0 flex-1 flex-col gap-0.5 px-3 py-2">
                              <span className="font-medium">{title}</span>
                              <span className="text-xs leading-relaxed text-muted-foreground">
                                {description}
                              </span>
                            </span>
                            <span aria-hidden className="chrome-icon-cell text-muted-foreground">
                              <ArrowRight className="size-3.5 rtl:rotate-180" />
                            </span>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    ))}
                  </>
                ) : items.length === 0 ? (
                  <p className="p-3 text-sm text-muted-foreground">No results.</p>
                ) : (
                  items.map((item) => (
                    <CommandGroup
                      key={item.url}
                      className="p-0"
                      aria-label={`${item.context}: ${item.title}`}
                    >
                      <CommandItem
                        value={item.url}
                        data-search-page={item.url}
                        onSelect={() => select(item.url)}
                        className={pageItemClass}
                      >
                        <span className="chrome-icon-cell text-muted-foreground" aria-hidden>
                          <FileText className="size-4" />
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5 px-3 py-2">
                          <span className="truncate text-[11px] font-medium text-link">
                            {item.context}
                          </span>
                          <span className="font-medium">{item.title}</span>
                          <span className="line-clamp-2 break-words text-xs text-muted-foreground">
                            {item.excerpt}
                          </span>
                        </span>
                        <span aria-hidden className="chrome-icon-cell text-muted-foreground">
                          <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
                        </span>
                      </CommandItem>
                      {item.headings.map((heading) => (
                        <CommandItem
                          key={heading.url}
                          value={heading.url}
                          data-search-heading={heading.url}
                          onSelect={() => select(heading.url)}
                          className="min-h-9 gap-2 rounded-none ps-8 pe-3 py-2 text-xs [&>svg:last-child]:hidden"
                        >
                          <Hash className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span className="font-medium">{heading.title}</span>
                            {heading.excerpt && (
                              <span className="line-clamp-1 break-words text-muted-foreground">
                                {heading.excerpt}
                              </span>
                            )}
                          </span>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  ))
                )}
              </CommandList>
            </Command>
            <div
              aria-hidden
              className={cn(
                layeredSurfaceHeader,
                "hidden shrink-0 items-center gap-3 border-t border-border px-3 py-2 text-[11px] text-muted-foreground sm:flex",
              )}
            >
              <span>↑ ↓ Navigate</span>
              <span>↵ Open</span>
              <span>Esc Close</span>
            </div>
          </div>
        </LayeredSurface>
      </DialogContent>
    </Dialog>
  );
}
