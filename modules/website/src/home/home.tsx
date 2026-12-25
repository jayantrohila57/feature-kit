import { getRegisteredItem } from "@modules/registry";
import { cn } from "@packages/ui/lib/utils";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Code2,
  Folder,
  History,
  Layers3,
  ListChecks,
  Package,
  Scale,
  Terminal,
  Workflow,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { githubUrl, siteRoutes } from "../navigation/index";
import {
  BuilderIllustration,
  FeatureCompositionIllustration,
  InstallationIllustration,
  KitsIllustration,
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

type Technology = { name: string; description: string; url: string; logo?: string; dark?: string };

const techStack: readonly { title: string; technologies: readonly Technology[] }[] = [
  {
    title: "Your application",
    technologies: [
      {
        name: "React",
        description: "Component and state composition.",
        url: "https://react.dev/",
        logo: "react-light",
        dark: "react-dark",
      },
      {
        name: "Next.js",
        description: "Application structure and server-first rendering.",
        url: "https://nextjs.org/",
        logo: "nextjs",
      },
      {
        name: "TypeScript",
        description: "Typed values and reusable contracts.",
        url: "https://www.typescriptlang.org/",
        logo: "typescript",
      },
      {
        name: "Tailwind CSS",
        description: "Your existing design tokens and styling.",
        url: "https://tailwindcss.com/",
        logo: "tailwind",
      },
    ],
  },
  {
    title: "Feature Kit",
    technologies: [
      {
        name: "shadcn/ui",
        description: "UI primitives and source installation.",
        url: "https://ui.shadcn.com/",
        logo: "shadcn-light",
        dark: "shadcn-dark",
      },
      {
        name: "Base UI",
        description: "Accessible, configurable primitives.",
        url: "https://base-ui.com/",
        logo: "base-ui-light",
        dark: "base-ui-dark",
      },
      {
        name: "React Hook Form",
        description: "Form state and lifecycle in Form Kit.",
        url: "https://react-hook-form.com/",
      },
      {
        name: "Zod",
        description: "Schema-driven validation in Form Kit.",
        url: "https://zod.dev/",
        logo: "zod",
      },
    ],
  },
];

// Local brand SVGs sourced from https://github.com/pheralb/svgl/tree/main/static/library.
function TechnologyIcon({ technology }: { technology: Technology }) {
  const { logo, dark } = technology;
  return (
    <span
      aria-hidden
      className="flex size-[var(--chrome-row-height)] shrink-0 self-start items-center justify-center border-e border-b border-border"
    >
      {logo ? (
        <>
          <Image
            src={`/brands/${logo}.svg`}
            alt=""
            width={24}
            height={24}
            unoptimized
            className={cn("size-6 object-contain", dark && "dark:hidden")}
          />
          {dark && (
            <Image
              src={`/brands/${dark}.svg`}
              alt=""
              width={24}
              height={24}
              unoptimized
              className="hidden size-6 object-contain dark:block"
            />
          )}
        </>
      ) : (
        <ListChecks className="size-5 text-link" />
      )}
    </span>
  );
}

function InlineLink({ href, children }: { href: string; children: ReactNode }) {
  const external = href.startsWith("https://");
  return (
    <Link
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      className="cursor-pointer font-medium text-link underline decoration-link/40 underline-offset-4 hover:bg-hover-surface hover:decoration-link"
    >
      {children}
      {external && (
        <ArrowUpRight aria-hidden className="ms-0.5 inline-block size-3 align-baseline" />
      )}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </Link>
  );
}

const faq = [
  {
    icon: Package,
    question: "What is a Feature Kit?",
    answer:
      "A kit is reusable application behavior distributed as source code. It composes your existing UI primitives instead of replacing your design system.",
  },
  {
    icon: Layers3,
    question: "Do I need to replace my shadcn components?",
    answer:
      "No. Feature Kit targets Base UI-compatible shadcn components and imports them through the configured aliases in your project.",
  },
  {
    icon: ListChecks,
    question: "Can I install only one field or capability?",
    answer:
      "Yes. Install an individual published registry entry or a full kit. Its declared dependencies are included by the shadcn CLI.",
  },
  {
    icon: Folder,
    question: "Does it work in a monorepo?",
    answer:
      "Yes. Choose the monorepo variant and prepare the intended feature workspace with its own aliases and local UI components before installation.",
  },
  {
    icon: History,
    question: "How do I update installed source?",
    answer:
      "You own the installed files. Review the changelog and incoming changes, preserve your customizations, and merge updates deliberately.",
  },
  {
    icon: Scale,
    question: "Is Feature Kit free and open source?",
    answer:
      "Yes. The project uses the MIT license, and contributions are welcome through the GitHub repository.",
  },
] as const;

function SectionLabel({ number, children }: { number: string; children: string }) {
  return (
    <div className="border-b border-border px-[var(--site-gutter)] py-3 lg:absolute lg:border-0 lg:px-0 lg:py-0 lg:inset-y-0 lg:start-0 lg:w-[var(--docs-sidebar-width)] lg:bg-secondary/40 lg:pt-[var(--chrome-row-height)]">
      <p className="flex items-center gap-3 font-mono text-[11px] font-medium uppercase tracking-wide text-link lg:sticky lg:top-[calc(var(--site-header-height)+var(--chrome-row-height))] lg:h-[var(--chrome-row-height)] lg:gap-0 lg:border-y lg:border-border lg:bg-secondary/70">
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
      {...(href.startsWith("https://") ? { target: "_blank", rel: "noreferrer" } : {})}
      className={cn(
        "flex h-[var(--chrome-row-height)] min-w-0 cursor-pointer items-center text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
        primary
          ? "bg-primary text-primary-foreground hover:bg-primary-hover"
          : "bg-background text-foreground hover:bg-hover-surface",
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
        {href.startsWith("https://") ? (
          <ArrowUpRight className="size-4" />
        ) : (
          <ArrowRight className="size-4" />
        )}
      </span>
    </Link>
  );
}

function SectionSeparator() {
  return (
    <div
      aria-hidden
      className="h-[var(--chrome-row-height)] border-b border-border bg-secondary/45"
    />
  );
}

export default function HomePage() {
  const kitEntries = [
    {
      item: getRegisteredItem("field-kit"),
      icon: Layers3,
      detail: "Install individual controls or the complete collection.",
    },
    {
      item: getRegisteredItem("form-kit"),
      icon: ListChecks,
      detail: "Manage validation, field errors, form state and submissions.",
    },
  ];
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
              Stop rebuilding the same application features in every project. Feature Kit extends{" "}
              <InlineLink href="https://ui.shadcn.com/">shadcn</InlineLink>'s{" "}
              <strong className="font-semibold text-foreground">source-code ownership</strong> model
              beyond UI components, so you can install reusable capabilities and{" "}
              <em>make them your own.</em>
            </p>
            <SectionSeparator />
            <div className="grid divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              <SectionAction href="/docs" primary>
                Read documentation
              </SectionAction>
              <SectionAction href="/kits">Explore registry</SectionAction>
            </div>
          </div>
          <div className="site-container content-space plotter-grid bg-secondary/20 flex min-w-0 items-center justify-center border-t border-border md:border-s md:border-t-0">
            <FeatureCompositionIllustration />
          </div>
        </div>
      </section>
      <SectionSeparator />
      <section className="relative isolate border-b" aria-labelledby="principles-title">
        <div className="grid items-stretch md:grid-cols-[minmax(0,3.5fr)_minmax(0,5fr)] lg:ms-[var(--docs-sidebar-width)] lg:border-s lg:border-border">
          <div className="site-container content-space plotter-grid bg-secondary/20 order-2 flex min-w-0 items-center justify-center border-t border-border md:order-1 md:border-t-0">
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
              A feature should accelerate your work, <em>not become another framework</em> you have
              to work around. Keep your existing{" "}
              <InlineLink href="/docs">application architecture</InlineLink>.
            </p>
            <dl className="divide-y divide-border">
              {principles.map(({ icon: Icon, title, description }) => (
                <div key={title} className="flex items-stretch">
                  <span
                    aria-hidden
                    className="flex w-[var(--chrome-row-height)] shrink-0 items-center justify-center border-e border-border text-link"
                  >
                    <Icon className="size-5" strokeWidth={1.5} />
                  </span>
                  <div className="min-w-0 flex-1 px-4 py-4">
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
      <section className="relative isolate border-b border-border" aria-labelledby="kits-title">
        <div className="grid items-stretch md:grid-cols-[minmax(0,5fr)_minmax(0,3.5fr)] lg:ms-[var(--docs-sidebar-width)] lg:border-s lg:border-border">
          <div className="min-w-0">
            <SectionLabel number="03">Available kits</SectionLabel>
            <h2
              id="kits-title"
              className="site-container content-space border-b border-border font-sans text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl"
            >
              Real features. Ready to install.
            </h2>
            <p className="site-container border-b border-border py-5 text-base leading-relaxed text-muted-foreground">
              Start with the capabilities available today. Each kit owns a focused concern. Install{" "}
              <strong className="font-semibold text-foreground">
                a full kit or only the capabilities you need
              </strong>
              .
            </p>
            <div className="grid divide-y divide-border border-b border-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              {kitEntries.map(({ item, icon: Icon, detail }) =>
                item ? (
                  <Link
                    key={item.name}
                    href={`/docs/kits/${item.name}`}
                    className="group flex min-w-0 cursor-pointer flex-col transition-colors hover:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                  >
                    <div className="flex h-[var(--chrome-row-height)] items-stretch border-b border-border bg-secondary/25">
                      <span className="flex w-[var(--chrome-row-height)] shrink-0 items-center justify-center border-e border-border text-link">
                        <Icon aria-hidden className="size-5" />
                      </span>
                      <h3 className="flex min-w-0 flex-1 items-center px-3 font-semibold group-hover:text-link">
                        {item.title ?? item.name}
                      </h3>
                      <span className="flex w-[var(--chrome-row-height)] shrink-0 items-center justify-center border-s border-border">
                        <ArrowRight
                          aria-hidden
                          className="size-4 text-muted-foreground group-hover:text-link"
                        />
                      </span>
                    </div>
                    <p className="p-4 text-sm leading-relaxed text-muted-foreground">
                      {item.description}{" "}
                      <strong className="font-medium text-foreground">{detail}</strong>
                    </p>
                  </Link>
                ) : null,
              )}
            </div>
            <SectionSeparator />
            <SectionAction href="/kits" primary>
              Explore all available kits
            </SectionAction>
          </div>
          <div className="site-container content-space plotter-grid bg-secondary/20 flex min-w-0 items-center justify-center border-t border-border md:border-s md:border-t-0">
            <KitsIllustration />
          </div>
        </div>
      </section>
      <SectionSeparator />
      <section className="relative isolate border-b bg-muted/15" aria-labelledby="setup-title">
        <div className="grid items-stretch md:grid-cols-[minmax(0,3.5fr)_minmax(0,5fr)] lg:ms-[var(--docs-sidebar-width)] lg:border-s lg:border-border">
          <div className="order-1 min-w-0 md:order-2 md:border-s md:border-border">
            <SectionLabel number="04">Installation model</SectionLabel>
            <h2
              id="setup-title"
              className="site-container content-space border-b border-border font-sans text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl"
            >
              One feature.
              <br />
              Two ways to organize it.
            </h2>
            <p className="site-container border-b border-border py-5 text-base leading-relaxed text-muted-foreground">
              Choose the structure that fits your project. The{" "}
              <InlineLink href="/docs/installation#registry">registry</InlineLink> describes source
              files and dependencies, while{" "}
              <InlineLink href="https://ui.shadcn.com/docs/cli">shadcn CLI</InlineLink> handles the
              installation.
            </p>
            <div className="grid divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              {[
                {
                  title: "Single application",
                  href: "/docs/installation#single-application",
                  description:
                    "Keep features in your app's source and use its existing UI components.",
                  path: "src/features/",
                  Icon: Folder,
                },
                {
                  title: "Monorepo",
                  href: "/docs/installation#monorepo",
                  description:
                    "Use a self-contained feature workspace with explicit dependencies and local UI aliases.",
                  path: "features/<kit>/src/",
                  Icon: Package,
                },
              ].map(({ title, href, description, path, Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="group flex min-w-0 cursor-pointer flex-col transition-colors hover:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                >
                  <div className="flex h-[var(--chrome-row-height)] items-center gap-2 border-b border-border px-4">
                    <Icon aria-hidden className="size-4 shrink-0 text-link" />
                    <h3 className="min-w-0 flex-1 font-medium group-hover:text-link">{title}</h3>
                    <ArrowRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                  </div>
                  <p className="flex-1 p-4 text-sm leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                  <code className="block border-t border-border bg-background px-4 py-3 font-mono text-xs text-link">
                    {path}
                  </code>
                </Link>
              ))}
            </div>
          </div>
          <div className="site-container content-space plotter-grid bg-secondary/20 order-2 flex min-w-0 items-center justify-center border-t border-border md:order-1 md:border-t-0">
            <InstallationIllustration />
          </div>
        </div>
      </section>
      <SectionSeparator />
      <section className="relative isolate border-b border-border" aria-labelledby="builder-title">
        <div className="grid items-stretch md:grid-cols-[minmax(0,5fr)_minmax(0,3.5fr)] lg:ms-[var(--docs-sidebar-width)] lg:border-s lg:border-border">
          <div className="min-w-0">
            <SectionLabel number="05">Import Builder</SectionLabel>
            <h2
              id="builder-title"
              className="site-container content-space border-b border-border font-sans text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl"
            >
              Build your installation.
            </h2>
            <p className="site-container border-b border-border py-5 text-base leading-relaxed text-muted-foreground">
              Configure a source-code installation around the project you already have. The{" "}
              <InlineLink href="/import">Import Builder</InlineLink> generates commands and guidance{" "}
              <em>without changing your files.</em>
            </p>
            <ol className="divide-y divide-border border-b border-border">
              {[
                {
                  icon: Folder,
                  title: "Choose the destination",
                  text: "Select a single app or monorepo workspace and the package manager you use.",
                },
                {
                  icon: Package,
                  title: "Select capabilities",
                  text: "Choose a full kit or individual components. Review the dependencies before installing.",
                },
                {
                  icon: Terminal,
                  title: "Generate the workflow",
                  text: "Get preview and install commands, along with optional guidance for your coding agent.",
                },
              ].map(({ icon: Icon, title, text }, index) => (
                <li key={title} className="flex items-stretch">
                  <span className="flex w-[var(--chrome-row-height)] shrink-0 items-center justify-center border-e border-border bg-secondary/30 font-mono text-xs text-link">
                    0{index + 1}
                  </span>
                  <div className="min-w-0 flex-1 px-4 py-4">
                    <h3 className="flex items-center gap-2 font-medium">
                      <Icon aria-hidden className="size-4 text-link" />
                      {title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <SectionSeparator />
            <div className="grid divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              <SectionAction href="/import" primary>
                Open Import Builder
              </SectionAction>
              <SectionAction href="/docs/installation">Installation guide</SectionAction>
            </div>
          </div>
          <div className="site-container content-space plotter-grid bg-secondary/20 flex min-w-0 items-center justify-center border-t border-border md:border-s md:border-t-0">
            <BuilderIllustration />
          </div>
        </div>
      </section>
      <SectionSeparator />
      <section className="relative isolate border-b" aria-labelledby="registry-title">
        <div className="grid items-stretch md:grid-cols-[minmax(0,3.5fr)_minmax(0,5fr)] lg:ms-[var(--docs-sidebar-width)] lg:border-s lg:border-border">
          <div className="site-container content-space plotter-grid bg-secondary/20 order-2 flex min-w-0 items-center justify-center border-t border-border md:order-1 md:border-t-0">
            <RegistryIllustration />
          </div>
          <div className="order-1 min-w-0 md:order-2 md:border-s md:border-border">
            <SectionLabel number="06">Developer workflow</SectionLabel>
            <h2
              id="registry-title"
              className="site-container content-space border-b border-border font-sans text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl"
            >
              From documentation
              <br />
              to your codebase.
            </h2>
            <p className="site-container border-b border-border py-5 text-base leading-relaxed text-muted-foreground">
              Prepare your project and explore the{" "}
              <InlineLink href="/kits">published registry</InlineLink>. Every kit has its own
              documentation and a clear installation path.{" "}
              <strong className="font-semibold text-foreground">Review before you install.</strong>
            </p>
            <ul className="divide-y divide-border border-b border-border text-sm">
              {[
                "Prepare a React or Next.js project with Base UI shadcn components.",
                "Choose your project structure and register the namespace.",
                "Browse published features and install only what you need.",
              ].map((step) => (
                <li key={step} className="flex items-stretch">
                  <span
                    aria-hidden
                    className="flex w-[var(--chrome-row-height)] shrink-0 items-center justify-center border-e border-border"
                  >
                    <Check className="size-4 text-link" />
                  </span>
                  <span className="flex min-w-0 flex-1 items-center px-4 py-3">{step}</span>
                </li>
              ))}
            </ul>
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
      <SectionSeparator />
      <section className="relative isolate border-b border-border" aria-labelledby="stack-title">
        <div className="min-w-0 lg:ms-[var(--docs-sidebar-width)] lg:border-s lg:border-border">
          <SectionLabel number="07">Tech stack</SectionLabel>
          <h2
            id="stack-title"
            className="site-container content-space border-b border-border font-sans text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl"
          >
            Built on the tools you know.
          </h2>
          <p className="site-container border-b border-border py-5 text-base leading-relaxed text-muted-foreground">
            Feature Kit works with{" "}
            <strong className="font-semibold text-foreground">React and Next.js</strong> projects.
            Use your existing stack and install only the dependencies required by your selected
            capabilities.
          </p>
          <div className="grid divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
            {techStack.map(({ title, technologies }) => (
              <div key={title} className="min-w-0">
                <h3 className="site-container flex h-[var(--chrome-row-height)] items-center border-b border-border bg-secondary/35 font-medium">
                  {title}
                </h3>
                <dl className="divide-y divide-border">
                  {technologies.map((technology) => (
                    <div key={technology.name} className="flex min-w-0 items-stretch">
                      <TechnologyIcon technology={technology} />
                      <div className="min-w-0 flex-1 px-4 py-3">
                        <dt>
                          <InlineLink href={technology.url}>{technology.name}</InlineLink>
                        </dt>
                        <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
                          {technology.description}
                        </dd>
                      </div>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </div>
      </section>
      <SectionSeparator />
      <section className="relative isolate border-b border-border" aria-labelledby="faq-title">
        <div className="grid min-w-0 md:grid-cols-[minmax(0,3.5fr)_minmax(0,5fr)] lg:ms-[var(--docs-sidebar-width)] lg:border-s lg:border-border">
          <SectionLabel number="08">Frequently asked questions</SectionLabel>
          <div className="min-w-0">
            <h2
              id="faq-title"
              className="site-container content-space border-b border-border font-sans text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl"
            >
              A few things worth knowing.
            </h2>
            <p className="site-container py-5 text-base leading-relaxed text-muted-foreground">
              Answers about installation, compatibility, and maintaining the source in your own
              project. For more detail, read the <InlineLink href="/docs">documentation</InlineLink>
              .
            </p>
          </div>
          <div className="divide-y divide-border border-t border-border md:border-s md:border-t-0">
            {faq.map(({ icon: Icon, question, answer }, index) => (
              <details key={question} className="group" open={index === 0}>
                <summary className="flex min-h-[var(--chrome-row-height)] cursor-pointer list-none items-stretch font-medium transition-colors hover:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                  <span
                    aria-hidden
                    className="flex w-[var(--chrome-row-height)] shrink-0 items-center justify-center border-e border-border text-link"
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="flex min-w-0 flex-1 items-center px-3 py-3 text-sm">
                    {question}
                  </span>
                  <span
                    aria-hidden
                    className="flex w-[var(--chrome-row-height)] shrink-0 items-center justify-center border-s border-border"
                  >
                    <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
                  </span>
                </summary>
                <p className="border-t border-border bg-secondary/20 py-4 ps-[calc(var(--chrome-row-height)+0.75rem)] pe-3 text-sm leading-relaxed text-muted-foreground">
                  {answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <SectionSeparator />
      <section
        className="relative isolate border-b border-border"
        aria-labelledby="contribute-title"
      >
        <div className="grid min-w-0 md:grid-cols-[minmax(0,5fr)_minmax(0,3.5fr)] lg:ms-[var(--docs-sidebar-width)] lg:border-s lg:border-border">
          <SectionLabel number="09">Open source</SectionLabel>
          <div className="min-w-0">
            <h2
              id="contribute-title"
              className="site-container content-space border-b border-border font-sans text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl"
            >
              Build Feature Kit with us.
            </h2>
            <p className="site-container py-5 text-base leading-relaxed text-muted-foreground">
              Feature Kit is{" "}
              <strong className="font-semibold text-foreground">
                open source and{" "}
                <InlineLink href={`${githubUrl}/blob/main/LICENSE`}>MIT licensed</InlineLink>
              </strong>
              . Share a reusable feature idea, improve the documentation, or help refine an existing
              kit.
            </p>
          </div>
          <div className="flex min-w-0 flex-col border-t border-border bg-secondary/15 md:border-s md:border-t-0">
            <div className="site-container flex flex-1 flex-col justify-center gap-2 py-5">
              <h3 className="font-semibold">Make a meaningful contribution.</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Review our conventions, report issues, and propose improvements through GitHub.
              </p>
            </div>
            <div className="divide-y divide-border border-t border-border">
              <SectionAction href={siteRoutes.contributing.href} primary>
                Contributing guide
              </SectionAction>
              <SectionAction href={githubUrl}>View GitHub repository</SectionAction>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
