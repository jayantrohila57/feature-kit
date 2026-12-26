"use client";

import { Button } from "@packages/ui/components/button";
import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

export function CopyButton({
  text,
  readText,
  label = "Copy code",
  displayLabel = "Copy",
  iconOnly = false,
  className,
}: {
  text?: string;
  readText?: () => string;
  label?: string;
  displayLabel?: string;
  iconOnly?: boolean;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timeout.current) clearTimeout(timeout.current);
    },
    [],
  );

  async function copy() {
    try {
      await navigator.clipboard.writeText(readText?.() ?? text ?? "");
      setCopied(true);
      if (timeout.current) clearTimeout(timeout.current);
      timeout.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy to clipboard");
    }
  }

  return (
    <Button
      aria-label={copied ? "Copied to clipboard" : label}
      title={copied ? "Copied to clipboard" : label}
      type="button"
      variant="ghost"
      size="sm"
      {...(className ? { className } : {})}
      onClick={copy}
    >
      {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
      <span aria-live="polite" className={iconOnly ? "sr-only" : undefined}>
        {copied ? "Copied" : displayLabel}
      </span>
    </Button>
  );
}
