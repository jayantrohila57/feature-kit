import { DocsHeaderSearch } from "@modules/documentation/search/client";
import {
  FeatureKitHeader,
  GitHubNavLink,
  HeaderActionCell,
  LandingFooter,
  PreFooterSponsor,
  ThemeToggle,
} from "@modules/website/chrome";
import type { Metadata } from "next";
import { Instrument_Sans, Instrument_Serif } from "next/font/google";
import "./globals.css";

import { SITE_DESCRIPTION, SITE_NAME } from "@modules/website/brand";
import { getMetadataBase } from "@modules/website/origin";
import { Providers } from "@modules/website/providers";
import { SiteMonitoring } from "./monitoring";
import sitemap from "./sitemap";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--site-font-sans",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--site-font-serif",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: {
    default: SITE_NAME,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { types: { "text/plain": [{ url: "/llms.txt", title: "AI documentation index" }] } },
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
  const { VERCEL_ENV } = process.env;
  return (
    <html
      lang="en"
      className={`${instrumentSans.variable} ${instrumentSerif.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-screen flex-col bg-background font-sans text-foreground antialiased">
        <Providers>
          <div
            data-site-shell
            className="mx-auto flex min-h-screen w-full max-w-[var(--site-max-width)] flex-1 flex-col border-x border-border bg-background"
          >
            <FeatureKitHeader
              actions={
                <>
                  <HeaderActionCell kind="search">
                    <DocsHeaderSearch />
                  </HeaderActionCell>
                  <HeaderActionCell>
                    <ThemeToggle />
                  </HeaderActionCell>
                  <HeaderActionCell>
                    <GitHubNavLink iconOnly />
                  </HeaderActionCell>
                </>
              }
            />
            <div className="flex min-w-0 flex-1 flex-col">{children}</div>
            <PreFooterSponsor />
            <LandingFooter />
          </div>
        </Providers>
        {VERCEL_ENV === "production" && (
          <SiteMonitoring
            origin={getMetadataBase().origin}
            allowedPaths={sitemap()
              .map(({ url }) => new URL(url).pathname)
              .filter((pathname) => pathname !== "/import")}
          />
        )}
      </body>
    </html>
  );
}
