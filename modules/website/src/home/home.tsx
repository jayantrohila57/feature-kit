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
import {
  LayeredSurface,
  layeredSurfaceActions,
  layeredSurfaceInner,
  layeredSurfaceInset,
} from "../catalog/catalog.layered-surface";
import { SiteLinkCard, SiteLinkCardGroup } from "../catalog/catalog.link-card";
import { githubUrl, siteRoutes, sponsorUrl } from "../navigation/index";
import {
  BuilderIllustration,
  FeatureCompositionIllustration,
  InstallationIllustration,
  KitsIllustration,
  OwnershipIllustration,
  RegistryIllustration,
} from "./home.illustration";
import { TechnologyMarquee } from "./home.marquee";

const principles = [
  {
    icon: Code2,
    title: "Pick what you need",
    description: "Install one field or a full kit.",
  },
  {
    icon: Layers3,
    title: "Keep your design system",
    description: "Use your existing Base UI shadcn components and theme.",
  },
  {
    icon: Workflow,
    title: "Connect your API",
    description: "Decide how to validate and save data.",
  },
] as const;

type Technology = { name: string; description: string; url: string; logo?: string; dark?: string };

const techStack: readonly { title: string; technologies: readonly Technology[] }[] = [
  {
    title: "Your application",
    technologies: [
      {
        name: "React",
        description: "Components and state.",
        url: "https://react.dev/",
        logo: "react-light",
        dark: "react-dark",
      },
      {
        name: "Next.js",
        description: "Routing and server rendering.",
        url: "https://nextjs.org/",
        logo: "nextjs",
      },
      {
        name: "TypeScript",
        description: "Type checking.",
        url: "https://www.typescriptlang.org/",
        logo: "typescript",
      },
      {
        name: "Tailwind CSS",
        description: "Styling.",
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
        description: "Components and CLI.",
        url: "https://ui.shadcn.com/",
        logo: "shadcn-light",
        dark: "shadcn-dark",
      },
      {
        name: "Base UI",
        description: "Accessible controls.",
        url: "https://base-ui.com/",
        logo: "base-ui-light",
        dark: "base-ui-dark",
      },
      {
        name: "React Hook Form",
        description: "Form state.",
        url: "https://react-hook-form.com/",
      },
      {
        name: "Zod",
        description: "Validation.",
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
    <span aria-hidden className="flex size-8 shrink-0 items-center justify-center">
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

function TechnologyLinks({ repeat = false }: { repeat?: boolean }) {
  return techStack.flatMap(({ title, technologies }) =>
    technologies.map((technology) => (
      <Link
        key={technology.name}
        href={technology.url}
        tabIndex={repeat ? -1 : undefined}
        target="_blank"
        rel="noreferrer"
        title={`${title}: ${technology.description}`}
        className="flex min-h-16 min-w-40 flex-1 items-center gap-2 border-e border-border px-3 text-sm font-medium hover:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <TechnologyIcon technology={technology} />
        <span className="min-w-0 flex-1">
          {technology.name}
          <span className="sr-only">
            : {technology.description} ({title}; opens in a new tab)
          </span>
        </span>
        <ArrowUpRight aria-hidden className="size-3 shrink-0 text-muted-foreground" />
      </Link>
    )),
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
      "A kit adds code for fields or forms to your project. You can edit it like any other source file.",
  },
  {
    icon: Layers3,
    question: "Do I need to replace my shadcn components?",
    answer: "No. Keep your Base UI shadcn components and existing aliases.",
  },
  {
    icon: ListChecks,
    question: "Can I install just one field?",
    answer: "Yes. Pick a field and the shadcn CLI installs its dependencies.",
  },
  {
    icon: Folder,
    question: "Does it work in a monorepo?",
    answer:
      "Yes. Set up local UI components and aliases in the target workspace, then choose Monorepo.",
  },
  {
    icon: History,
    question: "How do I update a kit?",
    answer:
      "Check the changelog and merge updates into your local files. Keep your custom changes.",
  },
  {
    icon: Scale,
    question: "Is Feature Kit free and open source?",
    answer: "Yes. Feature Kit uses the MIT license.",
  },
] as const;

function SectionLabel({ number, children }: { number: string; children: string }) {
  return (
    <div className="px-[var(--site-gutter)] pt-5 lg:absolute lg:px-0 lg:py-0 lg:inset-y-0 lg:start-0 lg:w-[var(--docs-sidebar-width)] lg:bg-secondary/40">
      <p className="flex items-center gap-3 font-mono text-[11px] font-medium uppercase tracking-wide text-link lg:sticky lg:top-[var(--site-header-height)] lg:min-h-[var(--chrome-row-height)] lg:gap-0 lg:bg-secondary/70">
        <span className="shrink-0 text-muted-foreground lg:flex lg:h-full lg:w-[var(--chrome-row-height)] lg:items-center lg:justify-center">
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
      <span aria-hidden className="chrome-icon-cell">
        {href.startsWith("https://") ? (
          <ArrowUpRight className="size-4" />
        ) : (
          <ArrowRight className="size-4" />
        )}
      </span>
    </Link>
  );
}

/** Breathing room between numbered homepage sections, not between individual items. */
function SectionGap({ beforeFooter = false }: { beforeFooter?: boolean }) {
  return (
    <div
      data-home-section-gap
      aria-hidden
      className={cn(
        "h-[var(--site-header-height)] bg-secondary/30",
        !beforeFooter && "border-b border-border",
      )}
    />
  );
}

export default function HomePage() {
  const kitEntries = [
    {
      item: getRegisteredItem("field-kit"),
      icon: Layers3,
      detail: "No form required.",
    },
    {
      item: getRegisteredItem("form-kit"),
      icon: ListChecks,
      detail: "Works with your own inputs.",
    },
    {
      item: getRegisteredItem("breadcrumbs-kit"),
      icon: Layers3,
      detail: "Reusable breadcrumbs kit.",
    },
    {
      item: getRegisteredItem("uploader-kit"),
      icon: Layers3,
      detail: "Persistent uploader layout.",
    },
    {
      item: getRegisteredItem("action-kit"),
      icon: Layers3,
      detail: "Reusable action kit.",
    },
    {
      item: getRegisteredItem("shell-kit"),
      icon: Layers3,
      detail: "Composable application frames.",
    },
    { item: getRegisteredItem("filter-kit"), icon: Layers3, detail: "Field-powered toolbar." },
    { item: getRegisteredItem("pagination-kit"), icon: Layers3, detail: "Server page controls." },
    { item: getRegisteredItem("listing-kit"), icon: Layers3, detail: "Composable result states." },
  ];
  return (
    <main id="main-content" tabIndex={-1} className="flex-1">
      <SectionGap />
      <section className="relative isolate border-b border-border" aria-labelledby="hero-title">
        <div
          data-home-hero-grid
          className="grid items-stretch md:grid-cols-[minmax(0,5fr)_minmax(0,3.5fr)] lg:ms-[var(--docs-sidebar-width)] lg:border-s lg:border-border"
        >
          <div className="min-w-0">
            <SectionLabel number="01">Introduction</SectionLabel>
            <h1
              id="hero-title"
              className="site-container content-space pb-3 font-sans text-4xl font-semibold leading-[1.02] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl 2xl:text-[5rem]"
            >
              React fields, forms, and shells.
              <br />
              <span className="text-link">Edit the source.</span>
            </h1>
            <p className="site-container py-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Add fields, forms, and application layouts to your React or Next.js app with{" "}
              <InlineLink href="https://ui.shadcn.com/">shadcn</InlineLink>. The code lives in your
              project.
            </p>
            <div className="grid divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              <SectionAction href="/docs" primary>
                Read the docs
              </SectionAction>
              <SectionAction href="/kits">Explore registry</SectionAction>
            </div>
          </div>
          <div className="site-container content-space plotter-grid bg-secondary/20 flex min-w-0 items-center justify-center border-t border-border md:border-s md:border-t-0">
            <FeatureCompositionIllustration />
          </div>
        </div>
      </section>
      <SectionGap />
      <section className="relative isolate border-b border-border" aria-labelledby="stack-title">
        <div className="min-w-0 lg:ms-[var(--docs-sidebar-width)] lg:border-s lg:border-border">
          <SectionLabel number="02">Technology stack</SectionLabel>
          <h2
            id="stack-title"
            className="site-container pt-5 text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            Supported tools
          </h2>
          <p className="site-container py-3 text-sm leading-relaxed text-muted-foreground">
            Feature Kit works with{" "}
            <strong className="font-semibold text-foreground">React and Next.js</strong> projects.
            Each kit lists its dependencies.
          </p>
          <LayeredSurface data-home-collection="technology" className={layeredSurfaceInset}>
            <div className={layeredSurfaceInner}>
              <TechnologyMarquee cloneChildren={<TechnologyLinks repeat />}>
                <TechnologyLinks />
              </TechnologyMarquee>
            </div>
          </LayeredSurface>
        </div>
      </section>
      <SectionGap />
      <section className="relative isolate border-b" aria-labelledby="principles-title">
        <div className="grid items-stretch md:grid-cols-[minmax(0,3.5fr)_minmax(0,5fr)] lg:ms-[var(--docs-sidebar-width)] lg:border-s lg:border-border">
          <div className="site-container content-space plotter-grid bg-secondary/20 order-2 flex min-w-0 items-center justify-center border-t border-border md:order-1 md:border-t-0">
            <OwnershipIllustration />
          </div>
          <div className="order-1 min-w-0 md:order-2 md:border-s md:border-border">
            <SectionLabel number="03">Design principles</SectionLabel>
            <h2
              id="principles-title"
              className="site-container content-space pb-3 font-sans text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl"
            >
              How it works
            </h2>
            <p className="site-container py-5 text-base leading-relaxed text-muted-foreground">
              Follow the <InlineLink href="/docs">guide</InlineLink> to add a kit to your app.
            </p>
            <LayeredSurface data-home-collection="benefits" className={layeredSurfaceInset}>
              <dl className={cn(layeredSurfaceInner, "divide-y divide-border")}>
                {principles.map(({ icon: Icon, title, description }) => (
                  <div key={title} className="flex min-h-[var(--chrome-row-height)] items-stretch">
                    <span aria-hidden className="chrome-icon-cell size-16 text-link">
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
            </LayeredSurface>
          </div>
        </div>
      </section>
      <SectionGap />
      <section className="relative isolate border-b border-border" aria-labelledby="kits-title">
        <div className="grid items-stretch md:grid-cols-[minmax(0,5fr)_minmax(0,3.5fr)] lg:ms-[var(--docs-sidebar-width)] lg:border-s lg:border-border">
          <div className="min-w-0">
            <SectionLabel number="04">Feature kits</SectionLabel>
            <h2
              id="kits-title"
              className="site-container content-space pb-3 font-sans text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl"
            >
              Available kits
            </h2>
            <p className="site-container py-5 text-base leading-relaxed text-muted-foreground">
              Use either kit on its own or combine them.
            </p>
            <SiteLinkCardGroup surface data-home-collection="kits" className={layeredSurfaceInset}>
              {kitEntries.map(({ item, icon: Icon, detail }) =>
                item ? (
                  <SiteLinkCard
                    key={item.name}
                    href={`/kits/${item.name}/guide`}
                    title={item.title ?? item.name}
                    description={
                      <>
                        {item.description}{" "}
                        <strong className="font-medium text-foreground">{detail}</strong>
                      </>
                    }
                    icon={<Icon className="size-5" />}
                    heading
                  />
                ) : null,
              )}
            </SiteLinkCardGroup>
            <SectionAction href="/kits" primary>
              Browse kits
            </SectionAction>
          </div>
          <div className="site-container content-space plotter-grid bg-secondary/20 flex min-w-0 items-center justify-center border-t border-border md:border-s md:border-t-0">
            <KitsIllustration />
          </div>
        </div>
      </section>
      <SectionGap />
      <section className="relative isolate border-b bg-muted/15" aria-labelledby="setup-title">
        <div className="grid items-stretch md:grid-cols-[minmax(0,3.5fr)_minmax(0,5fr)] lg:ms-[var(--docs-sidebar-width)] lg:border-s lg:border-border">
          <div className="order-1 min-w-0 md:order-2 md:border-s md:border-border">
            <SectionLabel number="05">Installation models</SectionLabel>
            <h2
              id="setup-title"
              className="site-container content-space pb-3 font-sans text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl"
            >
              Choose a project layout
            </h2>
            <p className="site-container py-5 text-base leading-relaxed text-muted-foreground">
              The <InlineLink href="/docs/installation#registry">registry</InlineLink> lists files
              and dependencies. The{" "}
              <InlineLink href="https://ui.shadcn.com/docs/cli">shadcn CLI</InlineLink> installs
              them.
            </p>
            <SiteLinkCardGroup
              surface
              data-home-collection="installation-model"
              className={layeredSurfaceInset}
            >
              {[
                {
                  title: "Single application",
                  href: "/docs/installation#single-application",
                  description: "Install directly in your app.",
                  path: "src/features/",
                  Icon: Folder,
                },
                {
                  title: "Monorepo",
                  href: "/docs/installation#monorepo",
                  description: "Give each kit its own workspace and UI aliases.",
                  path: "features/<kit>/src/",
                  Icon: Package,
                },
              ].map(({ title, href, description, path, Icon }) => (
                <SiteLinkCard
                  key={href}
                  href={href}
                  title={title}
                  description={description}
                  icon={<Icon className="size-4" />}
                  heading
                  footer={<code className="break-words font-mono text-xs text-link">{path}</code>}
                />
              ))}
            </SiteLinkCardGroup>
          </div>
          <div className="site-container content-space plotter-grid bg-secondary/20 order-2 flex min-w-0 items-center justify-center border-t border-border md:order-1 md:border-t-0">
            <InstallationIllustration />
          </div>
        </div>
      </section>
      <SectionGap />
      <section className="relative isolate border-b border-border" aria-labelledby="builder-title">
        <div className="grid items-stretch md:grid-cols-[minmax(0,5fr)_minmax(0,3.5fr)] lg:ms-[var(--docs-sidebar-width)] lg:border-s lg:border-border">
          <div className="min-w-0">
            <SectionLabel number="06">Import Builder</SectionLabel>
            <h2
              id="builder-title"
              className="site-container content-space pb-3 font-sans text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl"
            >
              Get install commands
            </h2>
            <p className="site-container py-5 text-base leading-relaxed text-muted-foreground">
              The <InlineLink href="/import">Import Builder</InlineLink> generates commands{" "}
              <em>without changing your files.</em>
            </p>
            <LayeredSurface data-home-collection="builder-workflow" className={layeredSurfaceInset}>
              <div className={layeredSurfaceInner}>
                <ol className="divide-y divide-border">
                  {[
                    {
                      icon: Folder,
                      title: "Choose a layout",
                      text: "Pick your app or workspace and package manager.",
                    },
                    {
                      icon: Package,
                      title: "Select kits or plugins",
                      text: "Check which dependencies they need.",
                    },
                    {
                      icon: Terminal,
                      title: "Copy the commands",
                      text: "Preview the changes, then install or copy the agent prompt.",
                    },
                  ].map(({ icon: Icon, title, text }, index) => (
                    <li key={title} className="flex min-h-[var(--chrome-row-height)] items-stretch">
                      <span className="chrome-icon-cell size-16 font-mono text-xs text-link">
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
                <div
                  className={cn(
                    layeredSurfaceActions,
                    "grid divide-y divide-border border-t border-border sm:grid-cols-2 sm:divide-x sm:divide-y-0",
                  )}
                >
                  <SectionAction href="/import" primary>
                    Open Import Builder
                  </SectionAction>
                  <SectionAction href="/docs/installation">Installation guide</SectionAction>
                </div>
              </div>
            </LayeredSurface>
          </div>
          <div className="site-container content-space plotter-grid bg-secondary/20 flex min-w-0 items-center justify-center border-t border-border md:border-s md:border-t-0">
            <BuilderIllustration />
          </div>
        </div>
      </section>
      <SectionGap />
      <section className="relative isolate border-b" aria-labelledby="registry-title">
        <div className="grid items-stretch md:grid-cols-[minmax(0,3.5fr)_minmax(0,5fr)] lg:ms-[var(--docs-sidebar-width)] lg:border-s lg:border-border">
          <div className="site-container content-space plotter-grid bg-secondary/20 order-2 flex min-w-0 items-center justify-center border-t border-border md:order-1 md:border-t-0">
            <RegistryIllustration />
          </div>
          <div className="order-1 min-w-0 md:order-2 md:border-s md:border-border">
            <SectionLabel number="07">Developer workflow</SectionLabel>
            <h2
              id="registry-title"
              className="site-container content-space pb-3 font-sans text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl"
            >
              Quick start
            </h2>
            <p className="site-container py-5 text-base leading-relaxed text-muted-foreground">
              Browse the <InlineLink href="/kits">registry</InlineLink>.{" "}
              <strong className="font-semibold text-foreground">Review before you install.</strong>
            </p>
            <LayeredSurface
              data-home-collection="developer-workflow"
              className={layeredSurfaceInset}
            >
              <div className={layeredSurfaceInner}>
                <ul className="divide-y divide-border text-sm">
                  {[
                    "Prepare a React or Next.js project with Base UI shadcn components.",
                    "Choose your project structure and register the namespace.",
                    "Install the fields or forms you need.",
                  ].map((step) => (
                    <li key={step} className="flex min-h-[var(--chrome-row-height)] items-stretch">
                      <span aria-hidden className="chrome-icon-cell size-12">
                        <Check className="size-4 text-link" />
                      </span>
                      <span className="flex min-w-0 flex-1 items-center px-4 py-2">{step}</span>
                    </li>
                  ))}
                </ul>
                <div
                  className={cn(
                    layeredSurfaceActions,
                    "grid divide-y divide-border border-t border-border sm:grid-cols-2 sm:divide-x sm:divide-y-0",
                  )}
                >
                  <SectionAction href="/docs/installation#requirements" primary>
                    Get started
                  </SectionAction>
                  <SectionAction href="/docs/installation#registry">Registry setup</SectionAction>
                </div>
              </div>
            </LayeredSurface>
          </div>
        </div>
      </section>
      <SectionGap />
      <section className="relative isolate border-b border-border" aria-labelledby="faq-title">
        <div className="grid min-w-0 md:grid-cols-[minmax(0,3.5fr)_minmax(0,5fr)] lg:ms-[var(--docs-sidebar-width)] lg:border-s lg:border-border">
          <SectionLabel number="08">Frequently asked questions</SectionLabel>
          <div className="min-w-0">
            <h2
              id="faq-title"
              className="site-container content-space pb-3 font-sans text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl"
            >
              FAQ
            </h2>
            <p className="site-container py-5 text-base leading-relaxed text-muted-foreground">
              For more details, see the <InlineLink href="/docs">documentation</InlineLink>.
            </p>
          </div>
          <div className="min-w-0 border-t border-border md:border-s md:border-t-0">
            <LayeredSurface data-home-collection="faq" className={layeredSurfaceInset}>
              <div className={cn(layeredSurfaceInner, "divide-y divide-border")}>
                {faq.map(({ icon: Icon, question, answer }, index) => (
                  <details key={question} className="group" open={index === 0}>
                    <summary className="flex min-h-[var(--chrome-row-height)] cursor-pointer list-none items-stretch font-medium transition-colors hover:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                      <span aria-hidden className="chrome-icon-cell text-link">
                        <Icon className="size-4" />
                      </span>
                      <span className="flex min-w-0 flex-1 items-center px-3 py-3 text-sm">
                        {question}
                      </span>
                      <span aria-hidden className="chrome-icon-cell">
                        <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
                      </span>
                    </summary>
                    <p className="pb-4 pt-1 ps-[calc(var(--chrome-row-height)+0.75rem)] pe-3 text-sm leading-relaxed text-muted-foreground">
                      {answer}
                    </p>
                  </details>
                ))}
              </div>
            </LayeredSurface>
          </div>
        </div>
      </section>
      <SectionGap />
      <section
        className="relative isolate border-b border-border"
        aria-labelledby="contribute-title"
      >
        <div className="grid min-w-0 md:grid-cols-[minmax(0,5fr)_minmax(0,3.5fr)] lg:ms-[var(--docs-sidebar-width)] lg:border-s lg:border-border">
          <SectionLabel number="09">Contribute</SectionLabel>
          <div className="min-w-0">
            <h2
              id="contribute-title"
              className="site-container content-space pb-3 font-sans text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl"
            >
              Contribute
            </h2>
            <p className="site-container py-5 text-base leading-relaxed text-muted-foreground">
              Feature Kit is{" "}
              <strong className="font-semibold text-foreground">
                open source and{" "}
                <InlineLink href={`${githubUrl}/blob/main/LICENSE`}>MIT licensed</InlineLink>
              </strong>
              . Suggest a feature or improve the docs.
            </p>
          </div>
          <div className="flex min-w-0 flex-col border-t border-border bg-secondary/15 md:border-s md:border-t-0">
            <div className="site-container flex flex-1 flex-col justify-center gap-2 py-5">
              <h3 className="font-semibold">Make a meaningful contribution.</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Report issues on GitHub.
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Support the project through GitHub Sponsors.
              </p>
            </div>
            <div className="divide-y divide-border border-t border-border">
              <SectionAction href={siteRoutes.contributing.href} primary>
                Contributing guide
              </SectionAction>
              <SectionAction href={githubUrl}>View GitHub repository</SectionAction>
              <SectionAction href={sponsorUrl}>Sponsor Feature Kit</SectionAction>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
