import { cn } from "@packages/ui/lib/utils";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { LayeredSurface, layeredSurfaceBody, layeredSurfaceInner } from "./catalog.layered-surface";

/** A continuous collection: only shared edges between real items are drawn.
 * In a two-column grid the first row has no top edge and only the second
 * item in each row draws the logical inline separator (including RTL).
 * A trailing odd item never acquires an outline or an empty companion cell. */
export function SiteLinkCardGroup({
  className,
  columns = 2,
  surface = false,
  header,
  iconTone = "accent",
  ...props
}: ComponentProps<"div"> & {
  columns?: 1 | 2;
  surface?: boolean;
  header?: ReactNode;
  iconTone?: "accent" | "neutral";
}) {
  const grid = (
    <div
      data-card-group
      {...props}
      className={cn(
        "grid min-w-0 [&>*]:border-border [&>*+*]:border-t",
        columns === 2 &&
          "sm:grid-cols-2 sm:[&>*:nth-child(2)]:border-t-0 sm:[&>*:nth-child(even)]:border-s",
        surface && header && layeredSurfaceBody,
        iconTone === "neutral" && "[&_[data-site-link-icon]]:text-muted-foreground",
        !surface && className,
      )}
    />
  );
  if (!surface) return grid;
  return (
    <LayeredSurface className={className}>
      <div className={layeredSurfaceInner}>
        {header}
        {grid}
      </div>
    </LayeredSurface>
  );
}

/** One link and one surface for navigation to a kit, component or guide.
 * The icon, copy, illustration and navigation indicator are not separate controls. */
export function SiteLinkCard({
  href,
  title,
  description,
  icon,
  illustration,
  meta,
  footer,
  heading = false,
}: {
  href: string;
  title: string;
  description: ReactNode;
  icon: ReactNode;
  illustration?: ReactNode;
  meta?: ReactNode;
  footer?: ReactNode;
  heading?: boolean;
}) {
  const external = /^https?:\/\//i.test(href);
  const Title = heading ? "h3" : "span";
  return (
    <Link
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      data-slot="site-link-card"
      className="group @container/link-card relative flex min-w-0 cursor-pointer flex-col gap-2 p-3 transition-colors hover:bg-hover-surface focus-visible:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:px-4 sm:py-3"
    >
      <div className="flex min-w-0 items-start gap-2.5">
        <span
          data-site-link-icon
          aria-hidden
          className="flex size-5 shrink-0 items-center justify-center text-link"
        >
          {icon}
        </span>
        <Title className="min-w-0 flex-1 break-words text-sm font-semibold leading-snug text-foreground group-hover:text-link group-focus-visible:text-link">
          {title}
        </Title>
        {external ? (
          <ArrowUpRight
            aria-hidden
            className="size-4 shrink-0 text-muted-foreground group-hover:text-link group-focus-visible:text-link"
          />
        ) : (
          <ArrowRight
            aria-hidden
            className="size-4 shrink-0 rtl:rotate-180 text-muted-foreground group-hover:text-link group-focus-visible:text-link"
          />
        )}
      </div>
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          {meta && (
            <span className="break-words font-mono text-[11px] font-medium text-link">
              <bdi dir="ltr">{meta}</bdi>
            </span>
          )}
          <span className="break-words text-xs leading-relaxed text-muted-foreground">
            {description}
          </span>
        </div>
        {illustration && (
          <div aria-hidden className="w-[clamp(3.5rem,24cqw,5.5rem)] shrink-0 self-center">
            {illustration}
          </div>
        )}
      </div>
      {footer && (
        <div className="flex min-w-0 items-center gap-2 text-xs leading-relaxed text-muted-foreground">
          {footer}
        </div>
      )}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </Link>
  );
}
