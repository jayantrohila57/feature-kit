"use client";

import { Check, Copy } from "lucide-react";
import type { ComponentProps } from "react";
import { useRef, useState } from "react";
import { Button } from "@/packages/ui/components/button";
import { cn } from "@/packages/ui/lib/utils";

export function MdxCodeBlock({ className, children, ...props }: ComponentProps<"pre">) {
  const ref = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  async function copy() {
    if (!ref.current) return;
    try {
      await navigator.clipboard.writeText(ref.current.textContent ?? "");
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }
  return (
    <figure className="relative my-5 overflow-hidden rounded-lg border bg-muted/30">
      <Button
        aria-label={copied ? "Code copied" : "Copy code"}
        variant="ghost"
        size="icon-sm"
        className="absolute end-2 top-2"
        onClick={copy}
      >
        {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
      </Button>
      <pre ref={ref} className={cn("overflow-x-auto p-4 pe-12 text-sm", className)} {...props}>
        {children}
      </pre>
    </figure>
  );
}
