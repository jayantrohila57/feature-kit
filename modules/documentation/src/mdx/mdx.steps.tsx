import type { ReactNode } from "react";

/** An ordered list of instructions, with numbering derived from document order. */
export function Steps({ children }: { children: ReactNode }) {
  return (
    <ol
      data-slot="docs-steps"
      className="my-6 list-decimal marker:text-transparent divide-y divide-border border-y border-border [counter-reset:doc-step]"
    >
      {children}
    </ol>
  );
}

export function Step({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <li data-slot="docs-step" className="min-w-0 [counter-increment:doc-step]">
      <div className="flex min-h-[var(--chrome-row-height)] items-stretch border-b border-border bg-secondary/25">
        <span
          aria-hidden
          className="chrome-icon-cell border-e border-border font-mono text-sm font-semibold text-link before:content-[counter(doc-step)]"
        />
        <p className="flex min-w-0 flex-1 items-center px-3 font-semibold text-sm">{title}</p>
      </div>
      {children ? (
        <div className="min-w-0 ms-[var(--chrome-row-height)] border-s border-border px-3 py-3 text-sm leading-relaxed text-muted-foreground [&>p]:my-2 [&>p]:text-sm [&>p]:text-inherit [&>p:first-child]:mt-0 [&>p:last-child]:mb-0">
          {children}
        </div>
      ) : null}
    </li>
  );
}
