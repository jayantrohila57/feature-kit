import { publicPageMetadata } from "@modules/website/brand";
import {
  DotGrid,
  LayeredSurface,
  layeredSurfaceBody,
  layeredSurfaceHeader,
  layeredSurfaceInner,
} from "@modules/website/catalog";
import { githubUrl, siteRoutes, sponsorUrl } from "@modules/website/navigation";
import { buttonVariants } from "@packages/ui/components/button";
import { cn } from "@packages/ui/lib/utils";
import Link from "next/link";

export const metadata = publicPageMetadata({
  path: "/pricing",
  title: "Pricing",
  description:
    "Feature Kit is free forever. Install, customize and use open-source kits without a Feature Kit subscription or license fee.",
});

const included = [
  "All published kits, components and plugins",
  "Single-app and monorepo installation",
  "Editable source in your own project",
  "Documentation, examples and agent guidance",
];

export default function PricingPage() {
  return (
    <main id="main-content" tabIndex={-1} className="site-container content-space flex-1">
      <header className="mx-auto max-w-2xl">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-link">Pricing</p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Free forever</h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          Feature Kit is free and open source. Install only the capabilities you need, keep the
          source in your own project, and customize it to fit your application.
        </p>
      </header>
      <div
        data-pricing-offer-background
        className="relative isolate my-[var(--site-gutter)] p-[var(--site-gutter)]"
      >
        <DotGrid className="absolute inset-0 -z-10" />
        <LayeredSurface className="mx-auto my-0 max-w-2xl">
          <section aria-labelledby="pricing-included" className={layeredSurfaceInner}>
            <div className={cn("border-b border-border p-4 sm:p-5", layeredSurfaceHeader)}>
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <p className="text-4xl font-semibold tracking-tight">
                  <bdi dir="ltr">$0</bdi>
                </p>
                <span className="text-sm text-muted-foreground">forever</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                No Feature Kit subscription, account or license fee.
              </p>
            </div>
            <div className={cn("p-4 sm:p-5", layeredSurfaceBody)}>
              <h2 id="pricing-included" className="text-sm font-semibold">
                What&apos;s included
              </h2>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed">
                {included.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2">
                    <span aria-hidden className="shrink-0 text-link">
                      ✓
                    </span>
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Link href={siteRoutes.importer.href} className={buttonVariants({ size: "lg" })}>
                  Install Feature Kit
                </Link>
                <Link
                  href={siteRoutes.docs.href}
                  className={buttonVariants({ size: "lg", variant: "outline" })}
                >
                  Read the docs
                </Link>
              </div>
            </div>
          </section>
        </LayeredSurface>
      </div>
      <div className="mx-auto max-w-2xl">
        <section aria-labelledby="pricing-license" className="space-y-2">
          <h2 id="pricing-license" className="text-xl font-semibold tracking-tight">
            Open-source license
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Feature Kit is released under the{" "}
            <a
              href={`${githubUrl}/blob/main/LICENSE`}
              className="font-medium text-link underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
            >
              MIT license
            </a>
            . Use, modify and distribute the source, including in commercial projects, according to
            the license terms. Separate third-party dependencies, hosting and services retain their
            own terms and costs.
          </p>
        </section>
        <section aria-labelledby="pricing-funding" className="mt-5 space-y-2">
          <h2 id="pricing-funding" className="text-xl font-semibold tracking-tight">
            Optional support
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            <a
              href={sponsorUrl}
              className="font-medium text-link underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
            >
              GitHub sponsorship
            </a>{" "}
            is entirely voluntary. Every published capability is available whether or not you
            sponsor Feature Kit.
          </p>
        </section>
      </div>
    </main>
  );
}
