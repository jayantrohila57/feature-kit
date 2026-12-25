"use client";

import { Button, buttonVariants } from "@packages/ui/components/button";
import { Copy, ExternalLink, Link2 } from "lucide-react";
import { toast } from "sonner";

export function DocsPageActions({
  markdownUrl,
  pagePath,
}: {
  markdownUrl: string;
  pagePath: string;
}) {
  async function copyPage() {
    try {
      const response = await fetch(markdownUrl);
      if (!response.ok) throw new Error("Page could not be loaded");
      await navigator.clipboard.writeText(await response.text());
      toast.success("Markdown copied");
    } catch {
      toast.error("Could not copy page");
    }
  }
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(new URL(pagePath, window.location.origin).href);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy link");
    }
  }
  return (
    <div className="flex h-[var(--chrome-row-height)] shrink-0 items-stretch divide-x divide-border border-s border-border">
      <div className="flex items-center px-2">
        <Button variant="ghost" aria-label="Copy page" onClick={copyPage}>
          <Copy aria-hidden />
          <span className="hidden sm:inline">Copy page</span>
        </Button>
      </div>
      <div className="chrome-icon-cell">
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="Copy link"
          title="Copy link"
          onClick={copyLink}
        >
          <Link2 aria-hidden />
        </Button>
      </div>
      <div className="flex items-center px-2">
        <a
          href={markdownUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="Open Markdown in a new tab"
          className={buttonVariants({ variant: "ghost" })}
        >
          <span className="hidden sm:inline">Markdown</span>
          <ExternalLink aria-hidden className="size-3.5" />
        </a>
      </div>
    </div>
  );
}
