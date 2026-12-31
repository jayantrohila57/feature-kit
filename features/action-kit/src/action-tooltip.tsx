"use client";

import { cloneElement, type ReactElement, useId, useState } from "react";
import type { ActionVariant } from "./action.types";

export function ActionTooltip({
  variant,
  label,
  children,
}: {
  variant: ActionVariant;
  label: string;
  children: ReactElement<{ "aria-describedby"?: string }>;
}) {
  const id = useId();
  const [dismissed, setDismissed] = useState(false);
  if (variant === "full") return children;
  return (
    <span
      className="group/action-tip relative inline-flex shrink-0"
      onPointerLeave={() => setDismissed(false)}
      onBlurCapture={() => setDismissed(false)}
      onClickCapture={() => setDismissed(true)}
      onKeyDownCapture={(event) => {
        if (event.key === "Escape") setDismissed(true);
      }}
    >
      {cloneElement(children, { "aria-describedby": id })}
      <span
        id={id}
        role="tooltip"
        className={
          dismissed
            ? "sr-only"
            : "pointer-events-none invisible absolute start-1/2 bottom-full z-50 mb-1 -translate-x-1/2 rtl:translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-xs text-background group-hover/action-tip:visible group-focus-within/action-tip:visible"
        }
      >
        {label}
      </span>
    </span>
  );
}
