import type { ReactNode } from "react";

/** An ordered list of instructions, with numbering derived from document order. */
export function Steps({ children }: { children: ReactNode }) {
  return (
    <ol
      data-slot="docs-steps"
      data-step-sequence
      className="my-6 list-decimal marker:text-transparent space-y-2 [counter-reset:doc-step]"
    >
      {children}
    </ol>
  );
}

/** Shared visual number node; ordered lists retain their native numbering. */
export function StepMarker({ number }: { number?: string }) {
  return (
    <span data-step-marker data-step-counter={number === undefined ? "" : undefined} aria-hidden>
      {number}
    </span>
  );
}

export function Step({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <li data-slot="docs-step" data-step-item className="min-w-0 [counter-increment:doc-step]">
      <div className="relative flex min-h-[var(--nav-item-desktop-height)] items-center py-1.5">
        <p className="relative min-w-0 flex-1 text-sm font-semibold">
          <StepMarker />
          {title}
        </p>
      </div>
      {children ? (
        <div className="min-w-0 pb-4 text-sm leading-relaxed text-muted-foreground [&>p]:my-2 [&>p]:text-sm [&>p]:text-inherit [&>p:first-child]:mt-0 [&>p:last-child]:mb-0">
          {children}
        </div>
      ) : null}
    </li>
  );
}
