"use client";

import {
  type CSSProperties,
  createElement,
  isValidElement,
  type ReactNode,
  useEffect,
  useState,
} from "react";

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
  if (isValidElement<{ children?: ReactNode }>(children) && children.type === "code") {
    const value = children.props.children;
    if (typeof value === "string") return value;
    // JSX interpolations may split a single command across adjacent text nodes.
    // Preserve their exact concatenation rather than treating it as highlighted MDX.
    if (
      Array.isArray(value) &&
      value.every((part) => typeof part === "string" || typeof part === "number")
    ) {
      return value.join("");
    }
  }
  return undefined;
}

// Compile with Fumadocs' real bundled lexer (the same engine as the MDX build).
// Its JSX conversion wraps code in opaque components, so the shared line-number
// renderer cannot see their token children. Use the HAST directly and render
// only text and the two known theme variables. Do not parse or inject HTML.
type HighlightTree = Awaited<ReturnType<typeof import("fumadocs-core/highlight")["highlightHast"]>>;

function renderHighlight(tree: HighlightTree, source: string): ReactNode | undefined {
  const pre = tree.children.find((node) => node.type === "element" && node.tagName === "pre");
  if (pre?.type !== "element") return undefined;
  const code = pre.children.find((node) => node.type === "element" && node.tagName === "code");
  if (code?.type !== "element") return undefined;
  let text = "";
  const lines: ReactNode[] = [];
  let lineIndex = 0;
  for (const line of code.children) {
    if (line.type === "text") {
      text += line.value;
      lines.push(line.value);
      continue;
    }
    if (line.type !== "element" || line.tagName !== "span") return undefined;
    const tokens: ReactNode[] = [];
    let tokenIndex = 0;
    for (const token of line.children) {
      if (token.type === "text") {
        text += token.value;
        tokens.push(token.value);
        continue;
      }
      if (token.type !== "element" || token.tagName !== "span") return undefined;
      let value = "";
      for (const child of token.children) {
        if (child.type !== "text") return undefined;
        value += child.value;
      }
      text += value;
      const style: Record<string, string> = {};
      if (typeof token.properties.style === "string") {
        for (const match of token.properties.style.matchAll(
          /(?:^|;)\s*(--shiki-(?:light|dark))\s*:\s*(#[0-9a-f]{6})(?=;|$)/gi,
        )) {
          if (match[1] && match[2]) style[match[1]] = match[2];
        }
      }
      tokens.push(
        createElement(
          "span",
          { key: `token-${tokenIndex++}`, style: style as CSSProperties },
          value,
        ),
      );
    }
    lines.push(createElement("span", { key: `line-${lineIndex++}`, className: "line" }, tokens));
  }
  // A lexer result is presentation only; never let it normalize the copied
  // source (including empty lines, spaces and final newline).
  return text === source ? createElement("code", null, lines) : undefined;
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
      .then(({ highlightHast }) => highlightHast(code, { lang }))
      .then((tree) => {
        const node = renderHighlight(tree, code);
        if (!cancelled && node) setResult({ code, language: lang, node });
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
