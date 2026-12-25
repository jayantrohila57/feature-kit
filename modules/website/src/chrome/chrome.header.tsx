import { type Button, buttonVariants } from "@packages/ui/components/button";
import { cn } from "@packages/ui/lib/utils";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { LambdaIcon } from "../brand/index";
import { GitHubIcon, githubUrl, SiteNavigationLinks } from "../navigation/index";
import { ThemeToggle } from "../theme/index";

export function FeatureKitBrandLink({
  className,
  href = "/",
  ...props
}: Omit<ComponentProps<typeof Link>, "href"> & { href?: ComponentProps<typeof Link>["href"] }) {
  return (
    <Link
      aria-label="Feature Kits home"
      href={href}
      className={cn(
        "inline-flex shrink-0 items-center gap-2 font-semibold text-base tracking-tight",
        className,
      )}
      {...props}
    >
      <LambdaIcon className="size-6 shrink-0 text-link" strokeWidth={2.25} />
      <span>Feature Kits</span>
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
      {!iconOnly && size !== "icon" ? "GitHub" : null}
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
        "flex h-full w-[var(--header-cell-size,var(--site-header-row-height))] min-w-0 shrink-0 items-center justify-center border-e border-border",
        kind === "search" && "md:w-auto md:px-2 xl:flex-1 xl:shrink",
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
      className={cn(
        "sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur-sm",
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
        className="grid h-[var(--site-header-row-height)] w-full grid-cols-[auto_minmax(0,1fr)_auto] items-stretch lg:grid-cols-[var(--docs-sidebar-width)_minmax(0,1fr)_auto] xl:grid-cols-[var(--docs-sidebar-width)_minmax(0,1fr)_calc(var(--docs-toc-width)+var(--site-gutter))]"
      >
        <div
          data-header-brand
          className="flex min-w-0 items-center gap-2 border-e border-border ps-[var(--site-gutter)] pe-3 sm:pe-4"
        >
          {leading}
          <FeatureKitBrandLink className="gap-1.5 [&_svg]:size-5" />
        </div>
        <div data-header-navigation className="flex min-w-0 items-stretch justify-start">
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
        </div>
      </nav>
    </header>
  );
}
