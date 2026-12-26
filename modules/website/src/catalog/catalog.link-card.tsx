import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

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
      className="group @container/link-card relative flex min-w-0 cursor-pointer flex-col gap-2.5 border border-border bg-background p-3 transition-colors hover:bg-hover-surface focus-visible:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:p-4"
    >
      <div className="flex min-w-0 items-start gap-2.5">
        <span aria-hidden className="flex size-5 shrink-0 items-center justify-center text-link">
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
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          {meta && (
            <span className="break-words font-mono text-[11px] font-medium text-link">{meta}</span>
          )}
          <span className="break-words text-xs leading-relaxed text-muted-foreground">
            {description}
          </span>
        </div>
        {illustration && (
          <div aria-hidden className="w-[clamp(4rem,28cqw,6.5rem)] shrink-0">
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
