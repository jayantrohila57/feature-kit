"use client";

import { useFetchSearch } from "@packages/fumadocs/search/client";
import { Button } from "@packages/ui/components/button";
import { Command, CommandInput, CommandItem, CommandList } from "@packages/ui/components/command";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@packages/ui/components/dialog";
import { Search } from "lucide-react";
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
            variant="outline"
            aria-label="Search documentation"
            className="min-w-0 gap-1.5 md:justify-start xl:flex-1"
          />
        }
      >
        <Search className="size-4" aria-hidden />
        <span className="hidden min-w-0 flex-1 truncate text-start md:inline">Search</span>
        <kbd className="hidden shrink-0 rounded border px-1 font-mono text-[10px] text-muted-foreground 2xl:inline">
          Ctrl/⌘ K
        </kbd>
      </DialogTrigger>
      <DialogContent
        className="top-[20%] max-h-[75dvh] translate-y-0 overflow-y-auto p-2 sm:max-w-lg"
        showCloseButton={false}
      >
        <DialogTitle className="sr-only">Search documentation</DialogTitle>
        <DialogDescription className="sr-only">Search pages and headings.</DialogDescription>
        <Command shouldFilter={false} label="Search documentation">
          <CommandInput
            value={search}
            onValueChange={onSearchChange}
            placeholder="Search documentation..."
          />
          <CommandList>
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
                <CommandItem key={item.id} value={item.id} onSelect={() => select(item.url)}>
                  {item.content}
                </CommandItem>
              ))
            )}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
