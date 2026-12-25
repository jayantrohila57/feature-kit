import type { ReactNode } from "react";

/** An ordered list of instructions, with numbering derived from document order. */
export function Steps({ children }: { children: ReactNode }) {
  return (
    // biome-ignore lint/a11y/noRedundantRoles: Safari drops list semantics from markerless lists.
    <ol role="list" data-slot="docs-steps" className="my-6 space-y-0 [counter-reset:doc-step]">
      {children}
    </ol>
  );
}

export function Step({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <li
      data-slot="docs-step"
      className="relative isolate min-w-0 ps-11 pb-5 [counter-increment:doc-step] last:pb-0 after:absolute after:start-[15px] after:top-8 after:bottom-0 after:-z-10 after:w-px after:bg-border last:after:hidden"
    >
      <span
        aria-hidden
        className="absolute start-0 top-0 flex size-8 items-center justify-center rounded-lg border bg-secondary font-mono text-sm font-semibold text-link before:content-[counter(doc-step)]"
      />
      <p className="min-h-8 content-center font-semibold text-sm">{title}</p>
      {children ? (
        <div className="min-w-0 text-sm leading-relaxed text-muted-foreground [&>p]:my-2 [&>p]:text-sm [&>p]:text-inherit [&>p:first-child]:mt-1 [&>p:last-child]:mb-0">
          {children}
        </div>
      ) : null}
    </li>
  );
}
