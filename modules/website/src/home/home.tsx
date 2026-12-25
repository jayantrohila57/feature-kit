import { getRegisteredKitCount } from "@modules/registry";
import { buttonVariants } from "@packages/ui/components/button";
import { ArrowRight, Blocks, Code2, Layers3, PackageOpen, Workflow } from "lucide-react";
import Link from "next/link";
import { LandingFooter } from "../chrome/index";

const principles = [
  {
    icon: Code2,
    title: "Own the source",
    description:
      "Installed code lives in your repository. Review it, adapt it, and choose when to update.",
  },
  {
    icon: Layers3,
    title: "Use your own UI",
    description:
      "Features compose existing Base UI-compatible shadcn components, so your project's styling stays yours.",
  },
  {
    icon: Workflow,
    title: "Keep business logic separate",
    description:
      "Reusable capabilities connect to your own APIs, data and product rules rather than prescribing them.",
  },
] as const;

export default function HomePage() {
  const count = getRegisteredKitCount();
  return (
    <div className="flex flex-1 flex-col">
      <main id="main-content" className="flex-1">
        <section className="border-b">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 sm:py-24 md:grid-cols-[1.2fr_0.8fr] lg:gap-16">
            <div className="max-w-2xl space-y-5">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-link">
                <span className="size-2 rounded-full bg-primary" /> Open-source · React + Next.js
              </p>
              <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                Build once.
                <br />
                Own the source.
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Feature Kit brings shadcn's source-code ownership model to reusable application
                features. Install the capabilities you need, compose them with your UI, and focus on
                your product.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <Link href="/docs" className={buttonVariants({ size: "lg" })}>
                  Read documentation <ArrowRight aria-hidden className="size-4" />
                </Link>
                <Link href="/kits" className={buttonVariants({ size: "lg", variant: "outline" })}>
                  Explore registry
                </Link>
              </div>
            </div>
            <div className="relative overflow-hidden rounded-xl border bg-muted/20 p-5 sm:p-7">
              <div
                className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(var(--border)_1px,transparent_1px)] [background-size:16px_16px]"
                aria-hidden
              />
              <div className="relative space-y-3">
                <div className="flex items-center justify-between border-b pb-3">
                  <span className="text-xs font-medium text-muted-foreground">
                    Composition model
                  </span>
                  <Blocks aria-hidden className="size-4 text-link" />
                </div>
                {[
                  ["01", "Shared UI", "Your shadcn primitives and theme"],
                  ["02", "Feature Kit", "Reusable, installable capabilities"],
                  ["03", "Your product", "Domain logic and application routes"],
                ].map(([step, title, description]) => (
                  <div
                    key={step}
                    className="flex items-center gap-3 rounded-lg border bg-background px-3 py-3"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/10 font-mono text-xs font-medium text-link">
                      {step}
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{title}</p>
                      <p className="text-xs text-muted-foreground">{description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
        <section
          className="mx-auto max-w-6xl px-6 py-14 sm:py-20"
          aria-labelledby="principles-title"
        >
          <div className="mb-8 max-w-xl">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-link">
              Designed for reuse
            </p>
            <h2 id="principles-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Your application stays yours.
            </h2>
          </div>
          <div className="divide-y border-y md:grid md:grid-cols-3 md:divide-x md:divide-y-0">
            {principles.map(({ icon: Icon, title, description }) => (
              <div key={title} className="space-y-3 py-6 md:px-6 md:first:ps-0 md:last:pe-0">
                <Icon className="size-5 text-link" aria-hidden />
                <h3 className="font-medium">{title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="border-y bg-muted/20" aria-labelledby="setup-title">
          <div className="mx-auto max-w-6xl px-6 py-12 sm:py-16">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-link">
              Installation model
            </p>
            <h2 id="setup-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">
              One source, two project layouts.
            </h2>
            <div className="mt-7 grid gap-4 md:grid-cols-2">
              {[
                {
                  title: "Single application",
                  description:
                    "Keep source inside your app, with dependencies in the app manifest.",
                  path: "src/features/",
                  href: "/docs/getting-started/single-app",
                },
                {
                  title: "Monorepo",
                  description: "Keep each feature in its own workspace and consume shared UI.",
                  path: "features/<kit>/src/",
                  href: "/docs/getting-started/monorepo",
                },
              ].map((layout) => (
                <Link
                  key={layout.href}
                  href={layout.href}
                  className="group flex items-start justify-between gap-4 rounded-lg border bg-background p-5 transition-colors hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <div className="space-y-2">
                    <h3 className="font-medium">{layout.title}</h3>
                    <p className="text-sm text-muted-foreground">{layout.description}</p>
                    <code className="block break-all font-mono text-xs text-link">
                      {layout.path}
                    </code>
                  </div>
                  <ArrowRight
                    className="mt-1 size-4 shrink-0 text-muted-foreground group-hover:text-link"
                    aria-hidden
                  />
                </Link>
              ))}
            </div>
          </div>
        </section>
        <section
          className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-6 py-14 sm:py-20"
          aria-labelledby="registry-title"
        >
          <div className="max-w-2xl">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-link">
              <PackageOpen aria-hidden className="size-4" /> Registry
            </div>
            <h2 id="registry-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {count ? "Explore published features." : "The foundation is taking shape."}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {count
                ? `${count} entries are published in the registry.`
                : "No kits have been published yet. Read the guides now and check the catalog for available releases."}
            </p>
          </div>
          <Link href="/kits" className={buttonVariants({ size: "lg", variant: "outline" })}>
            View catalog <ArrowRight aria-hidden className="size-4" />
          </Link>
        </section>
      </main>
      <LandingFooter />
    </div>
  );
}
