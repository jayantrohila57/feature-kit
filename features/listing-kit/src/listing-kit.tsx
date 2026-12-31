"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

export type ListingStatus =
  | { state: "ready" }
  | { state: "loading"; message: ReactNode; keepContent?: boolean; placeholder?: ReactNode }
  | { state: "empty"; message: ReactNode; action?: ReactNode }
  | { state: "error"; message: ReactNode; retry?: () => void; retryLabel?: string };

export type ListingKitProps = {
  label: string;
  toolbar?: ReactNode;
  pagination?: ReactNode;
  status: ListingStatus;
  children: ReactNode;
  className?: string;
};

/** Layout and state shell only; the host supplies rows, cards, grid, table, filters and requests. */
export function ListingKit({
  label,
  toolbar,
  pagination,
  status,
  children,
  className,
}: ListingKitProps) {
  const contentVisible =
    status.state === "ready" || (status.state === "loading" && status.keepContent);
  return (
    <section
      aria-label={label}
      data-slot="listing-kit"
      className={["flex min-w-0 flex-col", className].filter(Boolean).join(" ")}
    >
      {toolbar && <div className="min-w-0 border-b border-border pb-2">{toolbar}</div>}
      <div className="min-w-0 py-2">
        <div className="min-w-0" aria-busy={status.state === "loading"}>
          {contentVisible && children}
        </div>
        {status.state === "loading" && (
          <div
            role="status"
            className={
              status.keepContent
                ? "text-xs text-muted-foreground"
                : "flex min-h-24 flex-col items-center justify-center gap-2 text-sm text-muted-foreground"
            }
          >
            {status.placeholder}
            {status.message}
          </div>
        )}
        {status.state === "empty" && (
          <div
            role="status"
            className="flex min-h-24 flex-col items-center justify-center gap-2 px-2 text-center text-sm text-muted-foreground"
          >
            {status.message}
            {status.action}
          </div>
        )}
        {status.state === "error" && (
          <div
            role="alert"
            className="flex min-h-24 flex-col items-center justify-center gap-2 px-2 text-center text-sm text-muted-foreground"
          >
            {status.message}
            {status.retry && (
              <Button type="button" variant="outline" onClick={status.retry}>
                {status.retryLabel ?? "Retry"}
              </Button>
            )}
          </div>
        )}
      </div>
      {pagination && <div className="min-w-0 border-t border-border pt-2">{pagination}</div>}
    </section>
  );
}
