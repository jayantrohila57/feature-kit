import { cn } from "@packages/ui/lib/utils";
import { Children, cloneElement, isValidElement, type ReactNode } from "react";

export function LineNumber({ number }: { number: number }) {
  return (
    <span
      aria-hidden
      data-code-line-number={number}
      className="pointer-events-none absolute start-0 top-0 w-[calc(var(--site-code-gutter)-1ch)] select-none text-end font-mono text-muted-foreground! before:content-[attr(data-code-line-number)]"
    />
  );
}

// Number the existing syntax lines without changing their text nodes. The
// gutter uses generated CSS content, so copied and selected source stays exact.
export function addSyntaxLineNumbers(node: ReactNode, count: { value: number }): ReactNode {
  if (!isValidElement<{ children?: ReactNode; className?: string }>(node)) return node;
  if (node.props.className?.split(/\s+/).includes("line")) {
    if (node.props.className.split(/\s+/).includes("site-code-line")) {
      count.value += 1;
      return node;
    }
    count.value += 1;
    return cloneElement(
      node,
      { className: cn(node.props.className, "site-code-line") },
      <LineNumber number={count.value} />,
      node.props.children,
    );
  }
  return node.props.children === undefined
    ? node
    : cloneElement(
        node,
        {},
        Children.map(node.props.children, (child) => addSyntaxLineNumbers(child, count)),
      );
}
