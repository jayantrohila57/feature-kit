"use client";

import { Button } from "@packages/ui/components/button";
import { cn } from "@packages/ui/lib/utils";
import { Code2, FileCode, WrapText } from "lucide-react";
import type { ComponentProps } from "react";
import { useRef } from "react";
import { CopyButton } from "./code.copy-button";
import { readPlainCode, useSyntaxHighlight } from "./code.highlight";
import { useCodeWrapPreference } from "./code.wrap-preference";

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
  const [wrap, toggleWrap] = useCodeWrapPreference(defaultWrap);
  const name = dataTitle ?? title;
  const source = readPlainCode(children);
  const highlighted = useSyntaxHighlight(source, language);

  return (
    <figure
      data-site-code-viewer
      className="my-5 min-w-0 overflow-hidden rounded-lg border border-border bg-background"
    >
      <figcaption className="flex min-h-[var(--chrome-row-height)] flex-wrap items-stretch bg-secondary/85">
        <div className="flex min-w-0 flex-1 items-stretch">
          <span
            className="flex size-[var(--chrome-row-height)] shrink-0 items-center justify-center"
            aria-hidden
          >
            {name ? (
              <FileCode className="size-4 text-muted-foreground" />
            ) : (
              <Code2 className="size-4 text-muted-foreground" />
            )}
          </span>
          <span className="flex min-w-0 flex-1 items-center gap-2 px-1 text-xs font-medium">
            <span className="min-w-0 truncate">{name ?? language ?? "Code"}</span>
            {name && language ? (
              <span className="hidden shrink-0 font-mono text-[10px] text-muted-foreground sm:inline">
                {language}
              </span>
            ) : null}
          </span>
        </div>
        <div className="flex h-[var(--chrome-row-height)] shrink-0 items-stretch">
          <div className="flex items-center px-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-pressed={wrap}
              aria-label="Wrap long lines"
              title="Wrap long lines"
              className={cn(wrap && "bg-hover-surface text-foreground")}
              onClick={toggleWrap}
            >
              <WrapText aria-hidden />
              <span className="hidden sm:inline">Wrap</span>
            </Button>
          </div>
          <div className="flex items-center px-2">
            <CopyButton readText={() => source ?? ref.current?.textContent ?? ""} />
          </div>
        </div>
      </figcaption>
      <pre
        ref={ref}
        {...props}
        data-lenis-prevent-horizontal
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
