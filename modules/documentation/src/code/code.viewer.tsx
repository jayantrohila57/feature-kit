"use client";

import { Button } from "@packages/ui/components/button";
import { cn } from "@packages/ui/lib/utils";
import { Code2, FileCode, WrapText } from "lucide-react";
import type { ComponentProps } from "react";
import { useRef, useState } from "react";
import { CopyButton } from "./code.copy-button";
import { readPlainCode, useSyntaxHighlight } from "./code.highlight";

type CodeViewerProps = ComponentProps<"pre"> & {
  "data-language"?: string;
  "data-title"?: string;
  icon?: string;
  defaultWrap?: boolean;
};

export function CodeViewer({
  className,
  children,
  title,
  "data-language": language,
  "data-title": dataTitle,
  icon: _compilerIcon,
  defaultWrap = false,
  ...props
}: CodeViewerProps) {
  const ref = useRef<HTMLPreElement>(null);
  const [wrap, setWrap] = useState(defaultWrap);
  const name = dataTitle ?? title;
  const source = readPlainCode(children);
  const highlighted = useSyntaxHighlight(source, language);

  return (
    <figure className="my-5 min-w-0 overflow-hidden rounded-lg border bg-background">
      <figcaption className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b bg-secondary px-3 py-1.5">
        <div className="flex min-w-0 items-center gap-2 text-xs font-medium">
          {name ? (
            <FileCode className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          ) : (
            <Code2 className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          )}
          <span className="min-w-0 truncate">{name ?? language ?? "Code"}</span>
          {name && language ? (
            <span className="rounded border bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              {language}
            </span>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-pressed={wrap}
            aria-label="Wrap long lines"
            title="Wrap long lines"
            className={cn(wrap && "bg-muted text-foreground")}
            onClick={() => setWrap((value) => !value)}
          >
            <WrapText aria-hidden />
            <span className="hidden sm:inline">Wrap</span>
          </Button>
          <span className="h-4 w-px bg-border" aria-hidden />
          <CopyButton readText={() => source ?? ref.current?.textContent ?? ""} />
        </div>
      </figcaption>
      <pre
        ref={ref}
        {...props}
        data-wrap={wrap}
        data-language={language}
        className={cn(
          "min-w-0 overflow-x-auto bg-background p-4 font-mono text-sm leading-relaxed text-foreground focus-visible:outline-2 focus-visible:outline-ring",
          "[&.shiki_span]:[color:var(--shiki-light,inherit)] dark:[&.shiki_span]:[color:var(--shiki-dark,inherit)]",
          wrap
            ? "whitespace-pre-wrap break-words [&>code]:whitespace-pre-wrap [&>code]:break-words"
            : "whitespace-pre [&>code]:whitespace-pre",
          highlighted && "shiki",
          className,
        )}
        tabIndex={props.tabIndex ?? 0}
      >
        {highlighted ?? children}
      </pre>
    </figure>
  );
}
