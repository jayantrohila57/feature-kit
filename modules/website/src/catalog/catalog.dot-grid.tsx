import { cn } from "@packages/ui/lib/utils";
import type { ComponentProps } from "react";

/** Decorative adaptive fill; the parent controls available space and positioning. */
export function DotGrid({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      data-dot-grid
      aria-hidden="true"
      className={cn(
        "plotter-grid-soft pointer-events-none min-h-0 flex-1 bg-secondary/50 forced-colors:hidden",
        className,
      )}
    />
  );
}
