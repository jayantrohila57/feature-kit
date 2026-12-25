"use client";

import { useFetchSearch } from "@packages/fumadocs/search/client";
import { Button } from "@packages/ui/components/button";
import { Command, CommandInput, CommandItem, CommandList } from "@packages/ui/components/command";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@packages/ui/components/dialog";
import { ArrowRight, FileText, Hash, Search, Text, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export function DocsHeaderSearch() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { search, onSearchChange, data, isLoading, error } = useFetchSearch({ api: "/api/search" });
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
  const items =
    data?.query === search
      ? data.items.flatMap((item) => (item.type === "table" ? item.rows : [item]))
      : [];
  const pages = new Map(
    items
      .filter((item) => item.type === "page")
      .map((item) => {
        const context =
          item.breadcrumbs?.filter((part) => !["Docs", "Extra", "Kits"].includes(part)) ?? [];
        return [item.url, [...context, item.content].join(" / ")];
      }),
  );
  function select(url: string) {
    if (!url.startsWith("/docs")) return;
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
            className="min-w-0 gap-1.5 md:w-full md:justify-start"
          />
        }
      >
        <Search className="size-4" aria-hidden />
        <span className="hidden min-w-0 flex-1 truncate text-start md:inline">Search</span>
      </DialogTrigger>
      <DialogContent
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
            value={search}
            onValueChange={onSearchChange}
            placeholder="Search documentation..."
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
              items.map((item) => {
                const pageUrl = item.url.split("#")[0] ?? item.url;
                const context = pages.get(pageUrl);
                const Icon =
                  item.type === "page" ? FileText : item.type === "heading" ? Hash : Text;
                return (
                  <CommandItem
                    key={item.id}
                    value={item.id}
                    onSelect={() => select(item.url)}
                    className="min-h-[var(--chrome-row-height)] gap-0 rounded-none p-0 in-data-[slot=dialog-content]:rounded-none [&>svg:last-child]:hidden"
                  >
                    <span
                      className="chrome-icon-cell border-e border-border text-muted-foreground"
                      aria-hidden
                    >
                      <Icon className="size-4" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5 px-3 py-2">
                      {context && (
                        <span className="truncate text-[11px] font-medium text-link">
                          {context}
                        </span>
                      )}
                      {item.type !== "page" || !context ? (
                        <span className="line-clamp-2 break-words">{item.content}</span>
                      ) : null}
                    </span>
                    <span
                      aria-hidden
                      className="chrome-icon-cell border-s border-border text-muted-foreground"
                    >
                      <ArrowRight className="size-3.5" />
                    </span>
                  </CommandItem>
                );
              })
            )}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
