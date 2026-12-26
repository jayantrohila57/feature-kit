"use client";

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
import { ArrowRight, FileText, Hash, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { SearchResponse } from "../search.types";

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
    if (!/^\/docs(?:\/|#|$)/.test(url)) return;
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
        className="top-[12%] max-h-[76dvh] translate-y-0 gap-0 overflow-hidden rounded-md border border-border p-0 sm:max-w-xl"
        showCloseButton={false}
      >
        <div className="flex min-h-[var(--chrome-row-height)] items-stretch border-b border-border bg-secondary/35">
          <span className="chrome-icon-cell border-e border-border" aria-hidden>
            <Search className="size-4 text-link" />
          </span>
          <DialogTitle className="flex min-w-0 flex-1 items-center px-3">
            Search documentation
          </DialogTitle>
          <div className="chrome-icon-cell border-s border-border">
            <DialogClose render={<Button variant="ghost" size="icon" aria-label="Close search" />}>
              <X aria-hidden />
            </DialogClose>
          </div>
        </div>
        <DialogDescription className="sr-only">Search pages and headings.</DialogDescription>
        <Command
          className="min-h-0 rounded-none p-0"
          shouldFilter={false}
          label="Search documentation"
        >
          <CommandInput
            ref={inputRef}
            value={search}
            onValueChange={onSearchChange}
            placeholder="Search documentation..."
            maxLength={200}
          />
          <CommandList
            className="mt-2 max-h-[56dvh] divide-y divide-border border-t border-border"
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
              <p className="p-3 text-sm text-muted-foreground">Type to search.</p>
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
                    className="min-h-[var(--chrome-row-height)] gap-0 rounded-none p-0 in-data-[slot=dialog-content]:rounded-none [&>svg:last-child]:hidden"
                  >
                    <span
                      className="chrome-icon-cell border-e border-border text-muted-foreground"
                      aria-hidden
                    >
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
                    <span
                      aria-hidden
                      className="chrome-icon-cell border-s border-border text-muted-foreground"
                    >
                      <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
                    </span>
                  </CommandItem>
                  {item.headings.map((heading) => (
                    <CommandItem
                      key={heading.url}
                      value={heading.url}
                      data-search-heading={heading.url}
                      onSelect={() => select(heading.url)}
                      className="min-h-9 gap-2 rounded-none border-t border-border/50 ps-8 pe-3 py-2 text-xs [&>svg:last-child]:hidden"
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
      </DialogContent>
    </Dialog>
  );
}
