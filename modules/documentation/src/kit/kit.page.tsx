import {
  getRegisteredItem,
  getRegisteredItems,
  getRegistryDependencyNames,
  getRegistryItemRole,
  getRegistryItemRoleLabel,
  type RegistryCatalogItem,
} from "@modules/registry";
import { buttonVariants } from "@packages/ui/components/button";
import { ArrowLeft, BookOpen, ExternalLink, FileCode, Package, Puzzle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InstallPanel } from "../install/index";

type KitPageProps = { params: Promise<{ name: string }> };

export function getKitParams() {
  return getRegisteredItems().map((item) => ({ name: item.name }));
}

export async function getKitMetadata({ params }: KitPageProps): Promise<Metadata> {
  const { name } = await params;
  const item = getRegisteredItem(name);
  if (!item) notFound();
  return {
    title: item.title ?? item.name,
    ...(item.description ? { description: item.description } : {}),
  };
}

function documentationHref(item: RegistryCatalogItem): string {
  const kit = item.meta?.featureKit?.kit;
  const baseName = item.name.replace(/-workspace$/, "");
  if (kit === "blocks") return `/docs/blocks/${baseName.replace(/^block-/, "")}`;
  if (baseName === "field-kit-core") return "/docs/kits/field-kit/concepts";
  if (baseName === "field-kit-config") return "/docs/kits/field-kit/configuration";
  if (baseName === "form-kit-config") return "/docs/kits/form-kit/configuration";
  if (baseName === "form-kit-layout") return "/docs/kits/form-kit/layout";
  if (kit === "field-kit" && baseName !== "field-kit")
    return `/docs/kits/field-kit/basic-fields/${baseName.replace(/^field-/, "")}`;
  return kit ? `/docs/kits/${kit}` : "/docs";
}

function KitOverview({ item }: { item: RegistryCatalogItem }) {
  const kit = item.meta?.featureKit?.kit;
  const layout = item.meta?.featureKit?.layout;
  const related = getRegisteredItems().filter(
    (entry) =>
      entry.name !== item.name &&
      entry.meta?.featureKit?.kit === kit &&
      (entry.meta?.featureKit?.layout === layout || entry.meta?.featureKit?.layout === "both"),
  );
  const included = new Set(getRegistryDependencyNames(item));
  const cores = related.filter((entry) => getRegistryItemRole(entry) === "core");
  const bundled = related.filter(
    (entry) => getRegistryItemRole(entry) === "plugin" && included.has(entry.name),
  );
  const optional = related.filter(
    (entry) => getRegistryItemRole(entry) === "plugin" && !included.has(entry.name),
  );
  const guides =
    kit === "field-kit"
      ? [
          {
            title: "Field gallery",
            href: "/docs/kits/field-kit/basic-fields",
            description:
              "Explore every independently installable field plugin and its interactive states.",
          },
          {
            title: "Shared field contracts",
            href: "/docs/kits/field-kit/concepts",
            description: "Value ownership, state, errors and reusable group behavior.",
          },
          {
            title: "Configuration",
            href: "/docs/kits/field-kit/configuration",
            description: "Optional config-driven rendering of the published controls.",
          },
          {
            title: "Localization",
            href: "/docs/kits/field-kit/localization",
            description: "Adapt labels, locale and text direction.",
          },
          {
            title: "Integration patterns",
            href: "/docs/kits/field-kit/integration",
            description: "Use the same fields in filters, small editors and forms.",
          },
        ]
      : [
          {
            title: "Form fields gallery",
            href: "/docs/kits/form-kit/fields",
            description: "See every Field Kit control composed through the Form Kit lifecycle.",
          },
          {
            title: "Workflow examples",
            href: "/docs/examples",
            description:
              "Explore complete workflows, validations and reusable example compositions.",
          },
          {
            title: "Core concepts",
            href: "/docs/kits/form-kit/concepts",
            description: "Schema validation, field controllers, state, errors and submission.",
          },
          {
            title: "Configuration",
            href: "/docs/kits/form-kit/configuration",
            description: "Optional config-driven forms built from the shared Field Kit controls.",
          },
          {
            title: "Layout",
            href: "/docs/kits/form-kit/layout",
            description: "Optional semantic shell, sections, body and actions.",
          },
          {
            title: "Localization",
            href: "/docs/kits/form-kit/localization",
            description: "Adapt messages, labels and text direction.",
          },
          {
            title: "API reference",
            href: "/docs/kits/form-kit/api",
            description: "Actual public contracts and lifecycle hooks.",
          },
        ];
  const groups = [
    { title: "Shared core", entries: cores },
    { title: "Bundled plugins · included in this kit", entries: bundled },
    { title: "Optional plugins · install separately", entries: optional },
  ].filter((group) => group.entries.length > 0);
  return (
    <section
      aria-labelledby="kit-overview-heading"
      className="space-y-5 border-b border-border py-6"
    >
      <div className="space-y-2">
        <h2 id="kit-overview-heading" className="text-xl font-semibold">
          Explore this kit
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {kit === "field-kit"
            ? "Install the full kit or only the field plugins you need. The shared core is included when a field depends on it; configuration is a separately installable plugin."
            : "The base Form Kit contains the schema, controller, validation and submission lifecycle. Compose Field Kit controls through that lifecycle as needed; they remain independently installed. Configuration and layout are optional plugins."}
        </p>
      </div>
      <nav
        aria-label="Kit documentation guides"
        className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3"
      >
        {guides.map((guide) => (
          <Link
            key={guide.href}
            href={guide.href}
            className="min-w-0 space-y-2 bg-background p-3 hover:bg-hover-surface focus-visible:outline-2 focus-visible:outline-ring"
          >
            <span className="flex items-center gap-2 text-sm font-semibold text-link">
              <BookOpen aria-hidden className="size-4 shrink-0" />
              {guide.title}
            </span>
            <p className="text-xs leading-relaxed text-muted-foreground">{guide.description}</p>
          </Link>
        ))}
      </nav>
      {groups.map((group) => (
        <section key={group.title} className="space-y-2">
          <h3 className="text-sm font-semibold">
            {group.title} ({group.entries.length})
          </h3>
          <div className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {group.entries.map((entry) => (
              <div key={entry.name} className="flex min-w-0 flex-col bg-background">
                <div className="flex-1 space-y-2 p-3">
                  <h4 className="text-sm font-medium">{entry.title ?? entry.name}</h4>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {entry.description ?? entry.name}
                  </p>
                </div>
                <div className="flex flex-wrap items-center divide-x divide-border border-t border-border text-xs font-medium">
                  <Link
                    href={documentationHref(entry)}
                    aria-label={`${entry.title ?? entry.name} documentation`}
                    className="px-3 py-2 text-link hover:bg-hover-surface hover:underline"
                  >
                    Docs
                  </Link>
                  <Link
                    href={`/kits/${encodeURIComponent(entry.name)}`}
                    aria-label={`Install ${entry.title ?? entry.name}`}
                    className="px-3 py-2 text-link hover:bg-hover-surface hover:underline"
                  >
                    Install
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </section>
  );
}

export default async function KitPage({ params }: KitPageProps) {
  const { name } = await params;
  const item = getRegisteredItem(name);
  if (!item) notFound();
  const layout = item.meta?.featureKit?.layout;
  const baseName = name.replace(/-workspace$/, "");
  const single = getRegisteredItem(baseName);
  const workspace = getRegisteredItem(`${baseName}-workspace`);
  const kit = item.meta?.featureKit?.kit;
  const docsHref = documentationHref(item);

  return (
    <div className="content-space flex-1 min-w-0">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b pb-6">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 border border-border bg-secondary/25 px-2.5 py-1 font-mono text-xs text-muted-foreground">
            <Puzzle aria-hidden className="size-3.5" />
            {getRegistryItemRoleLabel(item)}
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
            {item.title ?? item.name}
          </h1>
          {item.description ? (
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              {item.description}
            </p>
          ) : null}
          <p className="mt-2 font-mono text-xs text-muted-foreground">@feature-kit/{item.name}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href={docsHref} className={buttonVariants({ variant: "outline" })}>
            <BookOpen aria-hidden className="size-3.5" /> Documentation
          </Link>
          <a
            href={`/r/${encodeURIComponent(item.name)}.json`}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({ variant: "outline" })}
          >
            Registry JSON <ExternalLink aria-hidden className="size-3.5" />
          </a>
        </div>
      </header>
      {getRegistryItemRole(item) === "kit" && (kit === "field-kit" || kit === "form-kit") ? (
        <KitOverview item={item} />
      ) : null}
      <div className="grid min-w-0 gap-8 py-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          <h2 className="text-xl font-semibold">Installation</h2>
          <InstallPanel
            itemName={item.name}
            {...(single && workspace
              ? {
                  layoutLinks: {
                    single: `/kits/${single.name}`,
                    monorepo: `/kits/${workspace.name}`,
                  },
                }
              : {})}
            {...(layout && layout !== "both" ? { supportedLayout: layout } : {})}
          />
          <Link
            href="/kits"
            className="inline-flex items-center gap-1.5 text-sm text-link hover:bg-hover-surface hover:underline"
          >
            <ArrowLeft aria-hidden className="size-4" /> Back to catalog
          </Link>
        </div>
        <aside
          className="min-w-0 space-y-[var(--chrome-row-height)]"
          aria-label="Registry entry details"
        >
          {item.meta?.workspacePrerequisites?.length ? (
            <section className="border border-border p-3">
              <h2 className="text-sm font-semibold">Workspace prerequisites</h2>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Install these in their own configured feature workspaces. Expose the documented
                public exports and add workspace package dependencies before installing.
              </p>
              <ul className="mt-2 font-mono text-xs">
                {item.meta.workspacePrerequisites.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            </section>
          ) : null}
          {item.dependencies?.length || item.registryDependencies?.length ? (
            <section className="border border-border">
              <h2 className="flex min-h-[var(--chrome-row-height)] items-stretch border-b border-border bg-secondary/35 text-sm font-semibold">
                <span className="chrome-icon-cell border-e border-border" aria-hidden>
                  <Package className="size-4 text-link" />
                </span>
                <span className="flex items-center px-3">Dependencies</span>
              </h2>
              {item.dependencies?.length ? (
                <div className="p-3">
                  <p className="mb-2 text-xs font-medium text-muted-foreground">Packages</p>
                  <ul className="space-y-1 font-mono text-xs">
                    {item.dependencies.map((dep) => (
                      <li key={dep} className="break-all">
                        {dep}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {item.registryDependencies?.length ? (
                <div className="p-3">
                  <p className="mb-2 text-xs font-medium text-muted-foreground">Registry entries</p>
                  <ul className="space-y-1 font-mono text-xs">
                    {item.registryDependencies.map((dep) => (
                      <li key={dep} className="break-all">
                        {dep}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>
          ) : null}
          {item.files?.length ? (
            <section className="border border-border">
              <h2 className="flex min-h-[var(--chrome-row-height)] items-stretch border-b border-border bg-secondary/35 text-sm font-semibold">
                <span className="chrome-icon-cell border-e border-border" aria-hidden>
                  <FileCode className="size-4 text-link" />
                </span>
                <span className="flex items-center px-3">Included files</span>
              </h2>
              <ul
                className="max-h-80 divide-y overflow-y-auto font-mono text-xs"
                data-lenis-prevent
              >
                {item.files.map((file) => (
                  <li key={file.path} className="break-all p-3">
                    {file.target ?? file.path}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
