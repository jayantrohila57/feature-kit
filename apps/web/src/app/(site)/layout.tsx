import { DocsHeaderSearch } from "@modules/documentation/search/client";
import { FeatureKitHeader, GitHubNavLink, ThemeToggle } from "@modules/website/chrome";
import type { ReactNode } from "react";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <FeatureKitHeader
        actions={
          <>
            <DocsHeaderSearch />
            <ThemeToggle />
            <GitHubNavLink iconOnly />
          </>
        }
      />
      <div className="relative flex flex-1 flex-col">{children}</div>
    </div>
  );
}
