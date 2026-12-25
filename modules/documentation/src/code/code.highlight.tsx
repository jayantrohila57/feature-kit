"use client";

import { type ComponentProps, isValidElement, type ReactNode, useEffect, useState } from "react";

// Only runtime snippets are processed here. MDX fences already contain themed
// tokens from the Fumadocs build and must not be highlighted a second time.
const languageAliases: Record<string, string> = {
  bash: "bash",
  shell: "bash",
  sh: "bash",
  zsh: "bash",
  js: "javascript",
  javascript: "javascript",
  jsx: "jsx",
  ts: "typescript",
  typescript: "typescript",
  tsx: "tsx",
  json: "json",
  jsonc: "jsonc",
  css: "css",
  html: "html",
  yaml: "yaml",
  yml: "yaml",
  markdown: "markdown",
  md: "markdown",
  mdx: "mdx",
  sql: "sql",
};

export function readPlainCode(children: ReactNode): string | undefined {
  if (
    isValidElement<{ children?: ReactNode }>(children) &&
    children.type === "code" &&
    typeof children.props.children === "string"
  ) {
    return children.props.children;
  }
  return undefined;
}

// Let the existing highlighter produce the actual syntax tokens with the same
// light/dark palette as compiled MDX. Preserve the CodeViewer's own <pre>.
function WithoutPre({ children }: ComponentProps<"pre">) {
  return <>{children}</>;
}

export function useSyntaxHighlight(code: string | undefined, language: string | undefined) {
  const lang = language ? languageAliases[language.trim().toLowerCase()] : undefined;
  const [result, setResult] = useState<{ code: string; language: string; node: ReactNode }>();

  useEffect(() => {
    if (code === undefined || !lang) return;
    let cancelled = false;

    // Load the highlighter on demand for raw client-side examples. A failed
    // grammar or an unavailable module leaves an honest, copyable plain block.
    void import("fumadocs-core/highlight")
      .then(({ highlight }) =>
        highlight(code, {
          lang,
          components: { pre: WithoutPre },
        }),
      )
      .then((node) => {
        if (!cancelled) setResult({ code, language: lang, node });
      })
      .catch(() => {
        // Plain code is always available; don't hide the snippet on failure.
      });

    return () => {
      cancelled = true;
    };
  }, [code, lang]);

  return result && result.code === code && result.language === lang ? result.node : undefined;
}
