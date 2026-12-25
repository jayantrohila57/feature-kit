import { cn } from "@packages/ui/lib/utils";
import { CircleAlert, Info, Lightbulb, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

const variants = {
  note: {
    label: "Note",
    icon: Info,
    className: "border-info/30 bg-info/5",
    iconClassName: "text-info",
  },
  tip: {
    label: "Tip",
    icon: Lightbulb,
    className: "border-success/30 bg-success/5",
    iconClassName: "text-success",
  },
  warning: {
    label: "Warning",
    icon: TriangleAlert,
    className: "border-warning/35 bg-warning/5",
    iconClassName: "text-warning",
  },
  important: {
    label: "Important",
    icon: CircleAlert,
    className: "border-destructive/30 bg-destructive/5",
    iconClassName: "text-destructive",
  },
} as const;

export type DocsCalloutVariant = keyof typeof variants;

type DocsCalloutProps = {
  title?: string;
  children: ReactNode;
  variant?: DocsCalloutVariant;
};

export function DocsCallout({ title, children, variant = "note" }: DocsCalloutProps) {
  const { label, icon: Icon, className, iconClassName } = variants[variant];
  return (
    <div
      role="note"
      aria-label={title ? `${label}: ${title}` : label}
      data-variant={variant}
      className={cn("not-prose my-5 flex min-w-0 gap-3 rounded-lg border p-3.5 text-sm", className)}
    >
      <span
        className={cn("mt-0.5 flex size-5 shrink-0 items-center justify-center", iconClassName)}
      >
        <Icon className="size-4" strokeWidth={1.75} aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="font-medium text-foreground">{title ?? label}</span>
          {title ? <span className="text-xs text-muted-foreground">{label}</span> : null}
        </div>
        <div className="text-muted-foreground [&>p]:my-1.5 [&>p]:text-sm [&>p]:text-inherit [&>p:first-child]:mt-0 [&>p:last-child]:mb-0 [&_code]:rounded [&_code]:bg-background [&_code]:px-1 [&_code]:text-foreground">
          {children}
        </div>
      </div>
    </div>
  );
}
