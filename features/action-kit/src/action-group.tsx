"use client";

import type { ReactNode } from "react";

export function ActionGroup({
  children,
  label = "Actions",
}: {
  children: ReactNode;
  label?: string;
}) {
  return (
    <fieldset aria-label={label} className="flex min-w-0 flex-wrap items-center gap-1">
      {children}
    </fieldset>
  );
}
