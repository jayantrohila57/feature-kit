"use client";

import {
  LayeredSurface,
  layeredSurfaceBody,
  layeredSurfaceHeader,
  layeredSurfaceHeaderBoundary,
  layeredSurfaceInner,
  siteSwitcherGroup,
  siteSwitcherItem,
} from "@modules/website/catalog";
import { Button } from "@packages/ui/components/button";
import { cn } from "@packages/ui/lib/utils";
import { Code2, FileCode, WrapText } from "lucide-react";
import { usePathname } from "next/navigation";
import {
  Children,
  type ComponentProps,
  type CSSProperties,
  Fragment,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { getAuthoredInstallCommandSource } from "../install/install.config";
import { ManagerSwitcher, useInstallPackageManager } from "../install/install.manager";
import { CopyButton } from "./code.copy-button";
import { readPlainCode, useSyntaxHighlight } from "./code.highlight";
import { addSyntaxLineNumbers, LineNumber } from "./code.lines";
import { useCodeWrapPreference } from "./code.wrap-preference";

type CodeViewerProps = ComponentProps<"pre"> & {
  "data-language"?: string;
  "data-title"?: string;
  icon?: string;
  defaultWrap?: boolean;
  copyLabel?: string;
  headerActions?: ReactNode;
};

function numberedCode(source: string | undefined, children: ReactNode, highlighted: ReactNode) {
  const count = { value: 0 };
  if (highlighted || source === undefined) {
    const node = Children.map(highlighted ?? children, (child) =>
      addSyntaxLineNumbers(child, count),
    );
    if (count.value || source === undefined) return { node, count: count.value };
  }
  const lines = (source ?? "").split("\n");
  const occurrences = new Map<string, number>();
  return {
    count: lines.length,
    node: (
      <code>
        {lines.map((line, index) => {
          const occurrence = (occurrences.get(line) ?? 0) + 1;
          occurrences.set(line, occurrence);
          return (
            <Fragment key={`${line}:${occurrence}`}>
              <span className="site-code-line">
                <LineNumber number={index + 1} />
                {line}
              </span>
              {index < lines.length - 1 ? "\n" : null}
            </Fragment>
          );
        })}
      </code>
    ),
  };
}

/** Bare shared code body; the surrounding preview owns its header and frame. */
function CodePre({
  node,
  count,
  wrap,
  bounded = false,
  highlighted,
  language,
  className,
  ...props
}: ComponentProps<"pre"> & {
  node: ReactNode;
  count: number;
  wrap: boolean;
  bounded?: boolean;
  highlighted: boolean;
  language?: string | undefined;
}) {
  const gutter = `${Math.max(2, String(count).length) + 2}ch`;
  return (
    <pre
      {...props}
      data-site-code-content
      data-code-scroll-both={bounded && !wrap ? true : undefined}
      data-lenis-prevent-horizontal
      dir="ltr"
      style={
        {
          ...props.style,
          "--site-code-gutter": gutter,
          // shadcn 4.24.1 mirrors the mask under any RTL ancestor. Source code
          // remains LTR, so preserve its physical horizontal gradient while
          // retaining the upstream scroll-driven animation and fade variables.
          "--scroll-fade-inline":
            "linear-gradient(to right, transparent 0, #000 var(--scroll-fade-s, 0px), #000 calc(100% - var(--scroll-fade-e, 0px)), transparent 100%)",
        } as CSSProperties
      }
      data-wrap={wrap}
      data-language={language}
      className={cn(
        "min-w-0 overflow-x-auto scroll-fade-3 [--scroll-fade-reveal:32px] focus-visible:scroll-fade-none forced-colors:scroll-fade-none p-4 font-mono text-sm leading-relaxed text-foreground [unicode-bidi:isolate] [&_code]:font-mono [&_code_*]:font-mono [&>code]:block [&>code]:bg-transparent [&>code]:p-0 [&>code]:rounded-none focus-visible:outline-2 focus-visible:outline-ring",
        "[&_.site-code-line]:relative [&_.site-code-line]:inline-block [&_.site-code-line]:min-h-[1lh] [&_.site-code-line]:min-w-full [&_.site-code-line]:ps-[var(--site-code-gutter)] [&_.site-code-line]:align-top",
        wrap
          ? "supports-[animation-timeline:scroll()]:scroll-fade-y [&_.site-code-line]:w-full"
          : "supports-[animation-timeline:scroll()]:scroll-fade-x [&_.site-code-line]:w-max",
        bounded && !wrap && "supports-[animation-timeline:scroll()]:scroll-fade-y",
        "[&.shiki_span]:[color:var(--shiki-light,inherit)] dark:[&.shiki_span]:[color:var(--shiki-dark,inherit)]",
        wrap
          ? "whitespace-pre-wrap break-words [&>code]:whitespace-pre-wrap [&>code]:break-words"
          : "whitespace-pre [&>code]:whitespace-pre",
        layeredSurfaceBody,
        highlighted && "shiki",
        className,
      )}
      tabIndex={props.tabIndex ?? 0}
    >
      {node}
    </pre>
  );
}

export function CodeContent({
  code,
  language = "tsx",
  defaultWrap = false,
  wrap: controlledWrap,
  className,
}: {
  code: string;
  language?: string;
  defaultWrap?: boolean;
  wrap?: boolean | undefined;
  className?: string;
}) {
  const [globalWrap] = useCodeWrapPreference(defaultWrap);
  const wrap = controlledWrap ?? globalWrap;
  const highlighted = useSyntaxHighlight(code, language);
  const numbered = numberedCode(code, undefined, highlighted);
  return (
    <CodePre
      {...numbered}
      wrap={wrap}
      bounded
      highlighted={!!highlighted}
      language={language}
      className={className}
      aria-label="Example source code"
    />
  );
}

/** The same global wrap and exact copy action group in standalone and embedded headers. */
export function CodeActions({
  text,
  readText,
  defaultWrap = false,
  wrap: controlledWrap,
  onToggleWrap,
  copyLabel,
}: {
  text?: string | undefined;
  readText?: (() => string) | undefined;
  defaultWrap?: boolean;
  wrap?: boolean | undefined;
  onToggleWrap?: (() => void) | undefined;
  copyLabel?: string | undefined;
}) {
  const [globalWrap, toggleWrap] = useCodeWrapPreference(defaultWrap);
  const wrap = controlledWrap ?? globalWrap;
  return (
    <fieldset className={cn(siteSwitcherGroup, "flex min-w-0")}>
      <legend className="sr-only">Code actions</legend>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-pressed={wrap}
        aria-label="Wrap long lines"
        title="Wrap long lines"
        className={cn(siteSwitcherItem, "size-8 px-0")}
        onClick={onToggleWrap ?? toggleWrap}
      >
        <WrapText aria-hidden className="size-4" />
      </Button>
      <CopyButton
        {...(copyLabel ? { label: copyLabel } : {})}
        iconOnly
        className={cn(siteSwitcherItem, "size-8 px-0")}
        readText={readText ?? (() => text ?? "")}
      />
    </fieldset>
  );
}

export function CodeViewer({
  className,
  children,
  title,
  "data-language": language,
  "data-title": dataTitle,
  icon: _compilerIcon,
  defaultWrap = false,
  copyLabel,
  headerActions,
  ...props
}: CodeViewerProps) {
  const ref = useRef<HTMLPreElement>(null);
  const [wrap] = useCodeWrapPreference(defaultWrap);
  const [manager, setManager] = useInstallPackageManager();
  const pathname = usePathname();
  const [authoredInstall, setAuthoredInstall] = useState<{ pathname: string; source: string }>();
  const source = readPlainCode(children);
  // Only actual component/installation guide CLI cards are eligible. Code
  // examples, prompts, mixed workspace scripts and injected dynamic controls
  // remain untouched. Compiled MDX children are opaque until committed.
  const allowAuthored =
    !headerActions &&
    (pathname === "/docs/installation" ||
      pathname === "/components" ||
      pathname.startsWith("/components/")) &&
    (!language || ["bash", "sh", "shell"].includes(language.toLowerCase()));
  useEffect(() => {
    if (!allowAuthored) return;
    const canonical = readPlainCode(children) ?? ref.current?.textContent ?? "";
    if (getAuthoredInstallCommandSource(canonical, "pnpm") !== undefined) {
      setAuthoredInstall({ pathname, source: canonical });
    } else {
      setAuthoredInstall(undefined);
    }
  }, [allowAuthored, children, pathname]);
  const authoredSource =
    allowAuthored && authoredInstall?.pathname === pathname ? authoredInstall.source : undefined;
  const transformed =
    authoredSource === undefined
      ? undefined
      : getAuthoredInstallCommandSource(authoredSource, manager);
  const displaySource = transformed !== undefined && manager !== "pnpm" ? transformed : source;
  const name =
    dataTitle ?? title ?? (authoredSource !== undefined ? "Installation commands" : undefined);
  const highlighted = useSyntaxHighlight(
    displaySource,
    language ?? (authoredSource !== undefined ? "bash" : undefined),
  );
  const numbered = numberedCode(displaySource, children, highlighted);
  const actions =
    headerActions ??
    (authoredSource !== undefined ? (
      <ManagerSwitcher manager={manager} onChange={setManager} compact />
    ) : undefined);

  return (
    <LayeredSurface
      data-site-code-viewer
      data-authored-install-command={authoredSource !== undefined ? true : undefined}
      className="@container/code-viewer"
    >
      <figure data-slot="code-viewer-card" className={cn("m-0", layeredSurfaceInner)}>
        <figcaption
          className={cn(
            "flex min-h-[var(--chrome-row-height)] flex-wrap items-stretch",
            layeredSurfaceHeader,
            layeredSurfaceHeaderBoundary,
          )}
        >
          <div
            className={cn(
              "flex min-w-0 flex-1 items-stretch",
              actions && "basis-full @min-[32rem]/code-viewer:basis-auto",
            )}
          >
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
              <span className="min-w-0 break-words leading-tight @min-[24rem]/code-viewer:truncate">
                {name ?? language ?? "Code"}
              </span>
              {name && language ? (
                <span className="hidden shrink-0 font-mono text-[10px] text-muted-foreground sm:inline">
                  {language}
                </span>
              ) : null}
            </span>
          </div>
          <div className="flex min-w-0 max-w-full shrink-0 flex-wrap items-center gap-1.5 px-1.5 py-1">
            {actions && <div className="flex min-w-0 items-center">{actions}</div>}
            <CodeActions
              defaultWrap={defaultWrap}
              copyLabel={copyLabel}
              readText={() => transformed ?? source ?? ref.current?.textContent ?? ""}
            />
          </div>
        </figcaption>
        <CodePre
          {...props}
          ref={ref}
          {...numbered}
          wrap={wrap}
          highlighted={!!highlighted}
          language={language}
          className={className}
        />
      </figure>
    </LayeredSurface>
  );
}
