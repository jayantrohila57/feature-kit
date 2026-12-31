"use client";

import {
  type ComponentProps,
  type ReactNode,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { getListScrollEdges } from "./shell-list.state";

type ListSlot = { children?: ReactNode; className?: string };
const cx = (base: string, extra?: string) => (extra ? `${base} ${extra}` : base);

/** Parent workspace provides available block-size; the shell itself never sets viewport height. */
export function ShellListRoot({ className, children, ...props }: ComponentProps<"section">) {
  return (
    <section
      {...props}
      data-slot="shell-list"
      className={cx(
        "flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-border bg-muted/35 dark:bg-muted/20",
        className,
      )}
    >
      {children}
    </section>
  );
}
export function ShellListToolbar({ className, children }: ListSlot) {
  return (
    <div data-slot="shell-list-toolbar" className={cx("min-w-0 shrink-0 border-b", className)}>
      {children}
    </div>
  );
}
export function ShellListContent({
  className,
  children,
  onScroll,
  ref,
  scrollFade = true,
  ...props
}: ComponentProps<"div"> & { scrollFade?: boolean }) {
  const viewport = useRef<HTMLDivElement | null>(null);
  const [edges, setEdges] = useState({ top: false, bottom: false });
  const attach = useCallback(
    (node: HTMLDivElement | null) => {
      viewport.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  const measure = useCallback(() => {
    const node = viewport.current;
    if (!node) return;
    const next = scrollFade
      ? getListScrollEdges(node.scrollTop, node.scrollHeight, node.clientHeight)
      : { top: false, bottom: false };
    setEdges((prev) => (prev.top === next.top && prev.bottom === next.bottom ? prev : next));
  }, [scrollFade]);
  useLayoutEffect(() => {
    const node = viewport.current;
    if (!node) return;
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    const resize = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(schedule);
    const observe = () => {
      resize?.disconnect();
      resize?.observe(node);
      for (const child of node.children) resize?.observe(child);
      schedule();
    };
    const mutation =
      typeof MutationObserver === "undefined" ? undefined : new MutationObserver(observe);
    mutation?.observe(node, { childList: true, subtree: true });
    observe();
    window.addEventListener("resize", schedule);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      resize?.disconnect();
      mutation?.disconnect();
      window.removeEventListener("resize", schedule);
    };
  }, [measure]);
  return (
    <div
      data-slot="shell-list-scroll"
      className="group/list-scroll relative flex min-h-0 min-w-0 flex-1 overflow-hidden"
    >
      <div
        {...props}
        ref={attach}
        data-slot="shell-list-content"
        onScroll={(event) => {
          measure();
          onScroll?.(event);
        }}
        tabIndex={props.tabIndex ?? 0}
        className={cx(
          "min-h-0 min-w-0 flex-1 overflow-auto overscroll-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
          className,
        )}
      >
        {children}
      </div>
      {scrollFade && (
        <>
          <div
            aria-hidden="true"
            data-slot="shell-list-fade-top"
            data-visible={edges.top}
            className="pointer-events-none absolute inset-x-0 top-0 h-3 bg-gradient-to-b from-background/80 to-transparent opacity-0 transition-opacity data-[visible=true]:opacity-100 group-focus-within/list-scroll:opacity-0! motion-reduce:transition-none"
          />
          <div
            aria-hidden="true"
            data-slot="shell-list-fade-bottom"
            data-visible={edges.bottom}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-3 bg-gradient-to-t from-background/80 to-transparent opacity-0 transition-opacity data-[visible=true]:opacity-100 group-focus-within/list-scroll:opacity-0! motion-reduce:transition-none"
          />
        </>
      )}
    </div>
  );
}
export function ShellListFooter({ className, children }: ListSlot) {
  return (
    <div data-slot="shell-list-footer" className={cx("min-w-0 shrink-0 border-t", className)}>
      {children}
    </div>
  );
}
export const ShellList = {
  Root: ShellListRoot,
  Toolbar: ShellListToolbar,
  Content: ShellListContent,
  Footer: ShellListFooter,
} as const;
