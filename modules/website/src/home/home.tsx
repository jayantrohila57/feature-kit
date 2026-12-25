import { buttonVariants } from "@packages/ui/components/button";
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
    <p className="flex items-center gap-3 font-mono text-xs font-medium uppercase tracking-wider text-link">
      <span className="text-muted-foreground">{number} /</span>
      {children}
    </p>
  );
}

function SectionNotes({
  label,
  entries,
}: {
  label: string;
  entries: readonly { label: string; text: string }[];
}) {
  return (
    <>
      <SectionSeparator />
      <section aria-label={label} className="border-b border-border">
        <dl className="grid divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {entries.map(({ label, text }) => (
            <div key={label} className="site-container py-4">
              <dt className="font-mono text-xs uppercase tracking-wide text-link">{label}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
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
          className="grid items-stretch md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:ms-[var(--docs-sidebar-width)] lg:border-s lg:border-border"
        >
          <div className="site-container content-space flex min-w-0 flex-col gap-6">
            <SectionLabel number="01">Open-source · React + Next.js</SectionLabel>
            <h1
              id="hero-title"
              className="font-sans text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-5xl xl:text-6xl"
            >
              Build once.
              <br />
              <span className="text-link">Own the source.</span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Stop rebuilding the same application features in every project. Feature Kit extends
              shadcn's source-code ownership model beyond UI components, so you can install reusable
              capabilities and make them your own.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/docs" className={buttonVariants({ size: "lg" })}>
                Read documentation <ArrowRight aria-hidden className="size-4" />
              </Link>
              <Link href="/kits" className={buttonVariants({ size: "lg", variant: "outline" })}>
                Explore registry
              </Link>
            </div>
          </div>
          <div className="site-container content-space flex min-w-0 items-start justify-center border-t border-border md:border-s md:border-t-0">
            <FeatureCompositionIllustration />
          </div>
        </div>
      </section>
      <SectionNotes
        label="Feature Kit foundations"
        entries={[
          { label: "Distribution", text: "Source files instead of an opaque runtime." },
          { label: "Compatibility", text: "React, Next.js and Base UI-compatible shadcn." },
          { label: "License", text: "Open source, MIT licensed." },
        ]}
      />
      <SectionSeparator />
      <section className="relative isolate border-b" aria-labelledby="principles-title">
        <div className="grid items-stretch md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:ms-[var(--docs-sidebar-width)] lg:border-s lg:border-border">
          <div className="site-container content-space order-2 flex min-w-0 items-start justify-center border-t border-border md:order-1 md:border-t-0">
            <OwnershipIllustration />
          </div>
          <div className="site-container content-space order-1 min-w-0 space-y-5 md:order-2 md:border-s md:border-border">
            <SectionLabel number="02">The principle</SectionLabel>
            <h2
              id="principles-title"
              className="font-serif text-3xl font-normal leading-tight tracking-normal sm:text-4xl lg:text-5xl"
            >
              Reusable by design.
              <br />
              Yours by default.
            </h2>
            <p className="text-base leading-relaxed text-muted-foreground">
              A feature should accelerate your work, not become another framework you have to work
              around.
            </p>
            <dl className="divide-y border-y">
              {principles.map(({ icon: Icon, title, description }) => (
                <div key={title} className="flex gap-4 py-4">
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
      <SectionNotes
        label="Architecture layers"
        entries={[
          { label: "UI", text: "Your local components and design tokens." },
          { label: "Feature", text: "Reusable logic, controls and integration points." },
          { label: "Application", text: "Your routes, data and product decisions." },
        ]}
      />
      <SectionSeparator />
      <section className="relative isolate border-b bg-muted/15" aria-labelledby="setup-title">
        <div className="grid items-stretch md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:ms-[var(--docs-sidebar-width)] lg:border-s lg:border-border">
          <div className="site-container content-space min-w-0 space-y-5">
            <SectionLabel number="03">Installation model</SectionLabel>
            <h2
              id="setup-title"
              className="font-serif text-3xl font-normal leading-tight tracking-normal sm:text-4xl lg:text-5xl"
            >
              One feature.
              <br />
              Two ways to organize it.
            </h2>
            <p className="text-base leading-relaxed text-muted-foreground">
              Choose the structure that fits your project. The registry describes source files and
              dependencies, while shadcn handles the installation.
            </p>
            <div className="divide-y border-y">
              <Link
                href="/docs/installation#single-application"
                className="group flex items-start justify-between gap-4 py-4 focus-visible:outline-2 focus-visible:outline-ring"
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
                className="group flex items-start justify-between gap-4 py-4 focus-visible:outline-2 focus-visible:outline-ring"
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
          <div className="site-container content-space flex min-w-0 items-start justify-center border-t border-border md:border-s md:border-t-0">
            <InstallationIllustration />
          </div>
        </div>
      </section>
      <SectionNotes
        label="Installation details"
        entries={[
          { label: "Dependencies", text: "Install the dependencies declared by each feature." },
          { label: "Placement", text: "Choose the target app or workspace." },
          { label: "Updates", text: "Review changes against your customized source." },
        ]}
      />
      <SectionSeparator />
      <section className="relative isolate border-b" aria-labelledby="registry-title">
        <div className="grid items-stretch md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:ms-[var(--docs-sidebar-width)] lg:border-s lg:border-border">
          <div className="site-container content-space order-2 flex min-w-0 items-start justify-center border-t border-border md:order-1 md:border-t-0">
            <RegistryIllustration />
          </div>
          <div className="site-container content-space order-1 min-w-0 space-y-6 md:order-2 md:border-s md:border-border">
            <SectionLabel number="04">Developer workflow</SectionLabel>
            <h2
              id="registry-title"
              className="font-serif text-3xl font-normal leading-tight tracking-normal sm:text-4xl lg:text-5xl"
            >
              From documentation
              <br />
              to your codebase.
            </h2>
            <p className="text-base leading-relaxed text-muted-foreground">
              Understand the installation model, prepare your project, and explore the registry as
              features become available. Each published kit has its own documentation and a clear
              installation path.
            </p>
            <ol className="divide-y border-y text-sm">
              {[
                "Prepare a React or Next.js project with Base UI shadcn components.",
                "Choose your project structure and register the namespace.",
                "Browse published features and install only what you need.",
              ].map((step, index) => (
                <li key={step} className="flex gap-4 py-4">
                  <span className="font-mono text-link">0{index + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/docs/installation#requirements"
                className={buttonVariants({ size: "lg" })}
              >
                Get started <ArrowRight aria-hidden className="size-4" />
              </Link>
              <Link
                href="/docs/installation#registry"
                className={buttonVariants({ size: "lg", variant: "outline" })}
              >
                Registry setup
              </Link>
            </div>
          </div>
        </div>
      </section>
      <SectionNotes
        label="Developer workflow details"
        entries={[
          {
            label: "Documentation",
            text: "Read the requirements and implementation guidance.",
          },
          { label: "Registry", text: "Use source and dependency metadata for installation." },
          {
            label: "Your repository",
            text: "Integrate, review and maintain the installed feature.",
          },
        ]}
      />
    </main>
  );
}
