import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { LambdaIcon } from "@/components/icons/lambda-icon";
import { GitHubIcon } from "@/components/site/github-icon";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { githubUrl, siteLinks } from "@/lib/site-nav";
import { Button } from "@/packages/ui/components/button";
import { cn } from "@/packages/ui/lib/utils";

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
        "inline-flex shrink-0 items-center gap-2 font-semibold text-sm tracking-tight",
        className,
      )}
      {...props}
    >
      <LambdaIcon className="size-4 shrink-0 text-primary" strokeWidth={2.25} />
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
    <Button
      render={
        <a
          aria-label="GitHub repository"
          title={tooltip}
          href={githubUrl}
          rel="noreferrer"
          target="_blank"
        />
      }
      nativeButton={false}
      className={className}
      size={size}
      variant={variant}
    >
      <GitHubIcon className="size-4" />
      {!iconOnly && size !== "icon" ? "GitHub" : null}
    </Button>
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
    <header className={cn("sticky top-0 z-50 w-full border-b bg-background", className)}>
      <nav
        aria-label="Main"
        className="flex h-14 w-full items-center justify-between gap-3 px-4 lg:px-6"
      >
        <div className="flex min-w-0 items-center gap-5">
          {leading}
          <FeatureKitBrandLink />
          {siteLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              {link.title}
            </Link>
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-1">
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
