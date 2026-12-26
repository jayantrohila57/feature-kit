import { cn } from "@packages/ui/lib/utils";
import { CircleAlert, Info, Lightbulb, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

const variants = {
  note: {
    label: "Note",
    icon: Info,
    className: "bg-info/5",
    iconClassName: "text-info",
  },
  tip: {
    label: "Tip",
    icon: Lightbulb,
    className: "bg-success/5",
    iconClassName: "text-success",
  },
  warning: {
    label: "Warning",
    icon: TriangleAlert,
    className: "bg-warning/5",
    iconClassName: "text-warning",
  },
  important: {
    label: "Important",
    icon: CircleAlert,
    className: "bg-destructive/5",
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
      className={cn("not-prose my-5 min-w-0 rounded-lg px-4 py-3 text-sm", className)}
    >
      <div className="flex min-h-6 items-center gap-2">
        <span className={cn("flex shrink-0 items-center", iconClassName)}>
          <Icon className="size-5" strokeWidth={1.75} aria-hidden />
        </span>
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <span className="font-medium text-foreground">{title ?? label}</span>
          {title ? <span className="text-xs text-muted-foreground">{label}</span> : null}
        </div>
      </div>
      <div className="pt-2 text-muted-foreground [&>p]:my-1.5 [&>p]:text-sm [&>p]:text-inherit [&>p:first-child]:mt-0 [&>p:last-child]:mb-0 [&_code]:rounded-sm [&_code]:bg-background [&_code]:px-1 [&_code]:text-foreground">
        {children}
      </div>
    </div>
  );
}
