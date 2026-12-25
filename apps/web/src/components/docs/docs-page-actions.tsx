"use client";

import { Copy, Link2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/packages/ui/components/button";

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
      <Button variant="ghost" size="icon" aria-label="Copy link" onClick={copyLink}>
        <Link2 aria-hidden />
      </Button>
      <Button
        variant="ghost"
        render={<a href={markdownUrl} target="_blank" rel="noreferrer" />}
        nativeButton={false}
      >
        Markdown
      </Button>
    </div>
  );
}
