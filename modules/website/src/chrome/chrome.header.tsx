import { type Button, buttonVariants } from "@packages/ui/components/button";
import { cn } from "@packages/ui/lib/utils";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { LambdaIcon } from "../brand/index";
import { GitHubIcon, githubUrl, SiteMobileMenu, SiteNavigationLinks } from "../navigation/index";
import { ThemeToggle } from "../theme/index";

export function FeatureKitBrandLink({
  className,
  href = "/",
  split = false,
  ...props
}: Omit<ComponentProps<typeof Link>, "href"> & {
  href?: ComponentProps<typeof Link>["href"];
  split?: boolean;
}) {
  return (
    <Link
      aria-label="Feature Kits home"
      href={href}
      className={cn(
        split
          ? "flex h-full min-w-0 flex-1 items-stretch font-semibold text-base tracking-tight"
          : "inline-flex shrink-0 items-center gap-2 font-semibold text-base tracking-tight",
        className,
      )}
      {...props}
    >
      {split ? (
        <>
          <span className="flex h-full aspect-square shrink-0 items-center justify-center">
            <LambdaIcon className="size-5 text-link" strokeWidth={2.25} />
          </span>
          <span
            data-brand-label
            className="flex min-w-0 flex-1 items-center whitespace-nowrap px-2 sm:px-3"
          >
            <span className="min-w-0 truncate">Feature Kits</span>
          </span>
        </>
      ) : (
        <>
          <LambdaIcon className="size-6 shrink-0 text-link" strokeWidth={2.25} />
          <span>Feature Kits</span>
        </>
      )}
    </Link>
  );
}

export function GitHubNavLink({
  className,
  iconOnly,
  tooltip,
  size = "icon",
  variant = "ghost",
}: {
  className?: string;
  iconOnly?: boolean;
  tooltip?: string;
  size?: ComponentProps<typeof Button>["size"];
  variant?: ComponentProps<typeof Button>["variant"];
}) {
  return (
    <a
      aria-label="GitHub repository"
      title={tooltip}
      href={githubUrl}
      rel="noreferrer"
      target="_blank"
      className={cn(buttonVariants({ size, variant }), className)}
    >
      <GitHubIcon className="size-4" />
      {!iconOnly && size !== "icon" ? (
        <>
          GitHub <ArrowUpRight aria-hidden className="size-3.5" />
        </>
      ) : null}
    </a>
  );
}

export function HeaderActionCell({
  children,
  className,
  kind = "icon",
}: {
  children: ReactNode;
  className?: string;
  kind?: "icon" | "search";
}) {
  return (
    <div
      data-header-action-cell={kind}
      className={cn(
        "flex h-full w-[var(--chrome-row-height)] min-w-0 shrink-0 items-center justify-center",
        kind === "search" && "lg:aspect-auto lg:w-auto lg:px-2 xl:flex-1 xl:shrink",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function FeatureKitHeader({
  className,
  leading,
  actions,
}: {
  className?: string;
  leading?: ReactNode;
  actions?: ReactNode;
  layout?: "site" | "docs";
  navMode?: "marketing" | "docs";
}) {
  return (
    <header
      data-site-sticky-header
      className={cn(
        "sticky top-0 z-50 h-[var(--site-header-height)] w-full shrink-0 border-b bg-background/95 backdrop-blur-sm",
        className,
      )}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[60] focus:rounded-md focus:border focus:bg-background focus:px-4 focus:py-2 focus:text-foreground"
      >
        Skip to content
      </a>
      <nav
        aria-label="Main"
        className="grid h-full w-full grid-cols-[minmax(0,1fr)_auto] items-stretch lg:grid-cols-[var(--docs-sidebar-width)_minmax(0,1fr)_auto]"
      >
        <div
          data-header-brand
          className="flex min-w-0 items-stretch border-border bg-primary text-primary-foreground lg:border-e"
        >
          {leading}
          <FeatureKitBrandLink
            split
            className="focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-foreground [&_svg]:text-primary-foreground"
          />
        </div>
        <div data-header-navigation className="hidden min-w-0 items-stretch justify-start lg:flex">
          <SiteNavigationLinks />
        </div>
        <div
          data-header-actions
          className="flex min-w-0 items-stretch justify-end border-s border-border"
        >
          {actions ?? (
            <>
              <HeaderActionCell>
                <ThemeToggle />
              </HeaderActionCell>
              <HeaderActionCell>
                <GitHubNavLink iconOnly />
              </HeaderActionCell>
            </>
          )}
          <SiteMobileMenu />
        </div>
      </nav>
    </header>
  );
}
