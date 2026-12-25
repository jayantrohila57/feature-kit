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
    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
      <Button variant="outline" onClick={copyPage}>
        <Copy aria-hidden />
        Copy page
      </Button>
      <div className="flex size-7 items-center justify-center rounded-md border border-border">
        <Button variant="ghost" size="icon-sm" aria-label="Copy link" onClick={copyLink}>
          <Link2 aria-hidden />
        </Button>
      </div>
      <a
        href={markdownUrl}
        target="_blank"
        rel="noreferrer"
        className={buttonVariants({ variant: "ghost" })}
      >
        Markdown <ExternalLink aria-hidden className="size-3.5" />
      </a>
    </div>
  );
}
