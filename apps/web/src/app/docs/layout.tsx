import type { ReactNode } from "react";
import { DocsNavigation } from "@/components/docs/docs-navigation";
import { DocsHeaderSearch } from "@/components/site/docs-header-search";
import { FeatureKitHeader, GitHubNavLink } from "@/components/site/feature-kit-header";
import { LandingFooter } from "@/components/site/landing-footer";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { source } from "@/lib/source";

export default function Layout({ children }: { children: ReactNode }) {
  const pages = source.getPages().map((page) => ({ title: page.data.title, url: page.url }));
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
      <div className="mx-auto grid w-full max-w-[100rem] flex-1 min-w-0 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <DocsNavigation pages={pages} />
        <main id="docs-main" className="min-w-0">
          {children}
        </main>
      </div>
      <LandingFooter />
    </div>
  );
}
