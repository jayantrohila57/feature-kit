import { LayeredSurface, layeredSurfaceInner } from "@modules/website/catalog";
import { cn } from "@packages/ui/lib/utils";
import { CircleAlert, Info, Lightbulb, TriangleAlert } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { DotGrid } from "../navigation/navigation.cells";

const variants = {
  note: {
    label: "Note",
    icon: Info,
    color: "var(--info)",
  },
  tip: {
    label: "Tip",
    icon: Lightbulb,
    color: "var(--success)",
  },
  warning: {
    label: "Warning",
    icon: TriangleAlert,
    color: "var(--warning)",
  },
  important: {
    label: "Important",
    icon: CircleAlert,
    color: "var(--destructive)",
  },
} as const;

export type DocsCalloutVariant = keyof typeof variants;

type DocsCalloutProps = {
  title?: string;
  children: ReactNode;
  variant?: DocsCalloutVariant;
};

export function DocsCallout({ title, children, variant = "note" }: DocsCalloutProps) {
  const { label, icon: Icon, color } = variants[variant];
  const style = {
    "--docs-callout-surface": `color-mix(in oklab, ${color} 10%, var(--background))`,
    "--docs-callout-icon": `color-mix(in oklab, ${color} 75%, var(--foreground))`,
  } as CSSProperties;
  return (
    <LayeredSurface className="my-5 min-w-0 bg-[var(--docs-callout-surface)]" style={style}>
      <div
        role="note"
        aria-label={title ? `${label}: ${title}` : label}
        data-variant={variant}
        className={cn(
          layeredSurfaceInner,
          "not-prose relative isolate bg-[var(--docs-callout-surface)] px-4 py-3 text-sm",
        )}
      >
        <DotGrid className="absolute inset-0 -z-10 bg-transparent opacity-50" />
        <div className="flex min-h-6 items-center gap-2">
          <span className="flex shrink-0 items-center text-[var(--docs-callout-icon)]">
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
    </LayeredSurface>
  );
}
