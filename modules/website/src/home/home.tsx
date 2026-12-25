import { cn } from "@packages/ui/lib/utils";
import { ArrowRight, ArrowUpRight, Code2, Layers3, Workflow } from "lucide-react";
import Link from "next/link";
import {
  FeatureCompositionIllustration,
  InstallationIllustration,
  OwnershipIllustration,
  RegistryIllustration,
} from "./home.illustration";

const principles = [
  {
    icon: Code2,
    title: "Own the source",
    description:
      "Review, modify and evolve the installed code in your repository. Updates are your decision.",
  },
  {
    icon: Layers3,
    title: "Keep your design system",
    description:
      "Features compose your Base UI-compatible shadcn components. Your theme and styling stay yours.",
  },
  {
    icon: Workflow,
    title: "Separate product rules from reusable logic",
    description:
      "Connect reusable behavior to your own APIs, data and business rules without prescribing them.",
  },
] as const;

function SectionLabel({ number, children }: { number: string; children: string }) {
  return (
    <div className="border-b border-border px-[var(--site-gutter)] py-3 lg:absolute lg:border-0 lg:px-0 lg:py-0 lg:inset-y-0 lg:start-0 lg:w-[var(--docs-sidebar-width)] lg:pt-[var(--chrome-row-height)]">
      <p className="flex items-center gap-3 font-mono text-[11px] font-medium uppercase tracking-wide text-link lg:sticky lg:top-[calc(var(--site-header-height)+var(--chrome-row-height))] lg:h-[var(--chrome-row-height)] lg:gap-0 lg:border-y lg:border-border lg:bg-secondary/35">
        <span className="shrink-0 text-muted-foreground lg:flex lg:h-full lg:w-[var(--chrome-row-height)] lg:items-center lg:justify-center lg:border-e lg:border-border">
          {number} /
        </span>
        <span className="min-w-0 lg:px-3">{children}</span>
      </p>
    </div>
  );
}

function SectionAction({
  href,
  primary = false,
  children,
}: {
  href: string;
  primary?: boolean;
  children: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex h-[var(--chrome-row-height)] min-w-0 cursor-pointer items-center text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
        primary
          ? "bg-primary text-primary-foreground hover:bg-primary/90"
          : "bg-background text-foreground hover:bg-secondary/40",
      )}
    >
      <span className="min-w-0 flex-1 px-[var(--site-gutter)]">{children}</span>
      <span
        aria-hidden
        className={cn(
          "flex h-full w-[var(--chrome-row-height)] shrink-0 items-center justify-center border-s",
          primary ? "border-primary-foreground/25" : "border-border",
        )}
      >
        <ArrowRight className="size-4" />
      </span>
    </Link>
  );
}

function SectionSeparator() {
  return (
    <div
      aria-hidden
      className="h-[var(--chrome-row-height)] border-b border-border bg-secondary/20"
    />
  );
}

export default function HomePage() {
  return (
    <main id="main-content" className="flex-1">
      <SectionSeparator />
      <section className="relative isolate border-b border-border" aria-labelledby="hero-title">
        <div
          data-home-hero-grid
          className="grid items-stretch md:grid-cols-[minmax(0,5fr)_minmax(0,3.5fr)] lg:ms-[var(--docs-sidebar-width)] lg:border-s lg:border-border"
        >
          <div className="min-w-0">
            <SectionLabel number="01">Open-source · React + Next.js</SectionLabel>
            <h1
              id="hero-title"
              className="site-container content-space border-b border-border font-sans text-4xl font-semibold leading-[1.02] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl 2xl:text-[5rem]"
            >
              Build once.
              <br />
              <span className="text-link">Own the source.</span>
            </h1>
            <p className="site-container border-b border-border py-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Stop rebuilding the same application features in every project. Feature Kit extends
              shadcn's source-code ownership model beyond UI components, so you can install reusable
              capabilities and make them your own.
            </p>
            <SectionSeparator />
            <div className="grid divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              <SectionAction href="/docs" primary>
                Read documentation
              </SectionAction>
              <SectionAction href="/kits">Explore registry</SectionAction>
            </div>
          </div>
          <div className="site-container content-space plotter-grid flex min-w-0 items-center justify-center border-t border-border md:border-s md:border-t-0">
            <FeatureCompositionIllustration />
          </div>
        </div>
      </section>
      <SectionSeparator />
      <section className="relative isolate border-b" aria-labelledby="principles-title">
        <div className="grid items-stretch md:grid-cols-[minmax(0,3.5fr)_minmax(0,5fr)] lg:ms-[var(--docs-sidebar-width)] lg:border-s lg:border-border">
          <div className="site-container content-space plotter-grid order-2 flex min-w-0 items-center justify-center border-t border-border md:order-1 md:border-t-0">
            <OwnershipIllustration />
          </div>
          <div className="order-1 min-w-0 md:order-2 md:border-s md:border-border">
            <SectionLabel number="02">The principle</SectionLabel>
            <h2
              id="principles-title"
              className="site-container content-space border-b border-border font-sans text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl"
            >
              Reusable by design.
              <br />
              Yours by default.
            </h2>
            <p className="site-container border-b border-border py-5 text-base leading-relaxed text-muted-foreground">
              A feature should accelerate your work, not become another framework you have to work
              around.
            </p>
            <dl className="divide-y divide-border">
              {principles.map(({ icon: Icon, title, description }) => (
                <div key={title} className="site-container flex gap-4 py-4">
                  <Icon
                    aria-hidden
                    strokeWidth={1.25}
                    className="mt-0.5 size-5 shrink-0 text-link"
                  />
                  <div>
                    <dt className="font-medium">{title}</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {description}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
      <SectionSeparator />
      <section className="relative isolate border-b bg-muted/15" aria-labelledby="setup-title">
        <div className="grid items-stretch md:grid-cols-[minmax(0,5fr)_minmax(0,3.5fr)] lg:ms-[var(--docs-sidebar-width)] lg:border-s lg:border-border">
          <div className="min-w-0">
            <SectionLabel number="03">Installation model</SectionLabel>
            <h2
              id="setup-title"
              className="site-container content-space border-b border-border font-sans text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl"
            >
              One feature.
              <br />
              Two ways to organize it.
            </h2>
            <p className="site-container border-b border-border py-5 text-base leading-relaxed text-muted-foreground">
              Choose the structure that fits your project. The registry describes source files and
              dependencies, while shadcn handles the installation.
            </p>
            <div className="divide-y divide-border">
              <Link
                href="/docs/installation#single-application"
                className="site-container group flex cursor-pointer items-start justify-between gap-4 py-4 transition-colors hover:bg-secondary/35 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
              >
                <div>
                  <h3 className="font-medium group-hover:text-link">Single application</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Keep features in your app's source and use its existing UI components.
                  </p>
                  <code className="mt-2 block font-mono text-xs text-link">src/features/</code>
                </div>
                <ArrowUpRight
                  aria-hidden
                  className="mt-1 size-4 shrink-0 text-muted-foreground group-hover:text-link"
                />
              </Link>
              <Link
                href="/docs/installation#monorepo"
                className="site-container group flex cursor-pointer items-start justify-between gap-4 py-4 transition-colors hover:bg-secondary/35 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
              >
                <div>
                  <h3 className="font-medium group-hover:text-link">Monorepo</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Use a self-contained feature workspace with explicit dependencies and local UI
                    aliases.
                  </p>
                  <code className="mt-2 block font-mono text-xs text-link">
                    features/&lt;kit&gt;/src/
                  </code>
                </div>
                <ArrowUpRight
                  aria-hidden
                  className="mt-1 size-4 shrink-0 text-muted-foreground group-hover:text-link"
                />
              </Link>
            </div>
          </div>
          <div className="site-container content-space plotter-grid flex min-w-0 items-center justify-center border-t border-border md:border-s md:border-t-0">
            <InstallationIllustration />
          </div>
        </div>
      </section>
      <SectionSeparator />
      <section className="relative isolate border-b" aria-labelledby="registry-title">
        <div className="grid items-stretch md:grid-cols-[minmax(0,3.5fr)_minmax(0,5fr)] lg:ms-[var(--docs-sidebar-width)] lg:border-s lg:border-border">
          <div className="site-container content-space plotter-grid order-2 flex min-w-0 items-center justify-center border-t border-border md:order-1 md:border-t-0">
            <RegistryIllustration />
          </div>
          <div className="order-1 min-w-0 md:order-2 md:border-s md:border-border">
            <SectionLabel number="04">Developer workflow</SectionLabel>
            <h2
              id="registry-title"
              className="site-container content-space border-b border-border font-sans text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl"
            >
              From documentation
              <br />
              to your codebase.
            </h2>
            <p className="site-container border-b border-border py-5 text-base leading-relaxed text-muted-foreground">
              Understand the installation model, prepare your project, and explore the registry as
              features become available. Each published kit has its own documentation and a clear
              installation path.
            </p>
            <ol className="divide-y divide-border border-b border-border text-sm">
              {[
                "Prepare a React or Next.js project with Base UI shadcn components.",
                "Choose your project structure and register the namespace.",
                "Browse published features and install only what you need.",
              ].map((step, index) => (
                <li key={step} className="site-container flex gap-4 py-4">
                  <span className="font-mono text-link">0{index + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            <SectionSeparator />
            <div className="grid divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              <SectionAction href="/docs/installation#requirements" primary>
                Get started
              </SectionAction>
              <SectionAction href="/docs/installation#registry">Registry setup</SectionAction>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
