import { DocsHeaderSearch } from "@modules/documentation/search/client";
import {
  FeatureKitHeader,
  GitHubNavLink,
  LandingFooter,
  ThemeToggle,
} from "@modules/website/chrome";
import type { Metadata } from "next";
import "./globals.css";

import { SITE_DESCRIPTION, SITE_NAME } from "@modules/website/brand";
import { getMetadataBase } from "@modules/website/origin";
import { Providers } from "@modules/website/providers";

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: {
    default: SITE_NAME,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  appleWebApp: {
    title: SITE_NAME,
    capable: true,
    statusBarStyle: "default",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col bg-background font-sans text-foreground antialiased">
        <Providers>
          <FeatureKitHeader
            actions={
              <>
                <DocsHeaderSearch />
                <ThemeToggle />
                <GitHubNavLink iconOnly />
              </>
            }
          />
          <div className="flex min-w-0 flex-1 flex-col">{children}</div>
          <LandingFooter />
        </Providers>
      </body>
    </html>
  );
}
