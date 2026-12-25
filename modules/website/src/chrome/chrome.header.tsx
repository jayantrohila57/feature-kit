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
        className="site-container flex h-16 items-center justify-between gap-3"
      >
        <div className="flex min-w-0 items-center gap-3 sm:gap-7">
          {leading}
          <FeatureKitBrandLink />
          <SiteNavigationLinks />
        </div>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {actions ?? (
            <>
              <ThemeToggle />
              <GitHubNavLink iconOnly />
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
