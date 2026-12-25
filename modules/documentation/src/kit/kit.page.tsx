import { getRegisteredItem, getRegisteredItems } from "@modules/registry";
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

export default async function KitPage({ params }: KitPageProps) {
  const { name } = await params;
  const item = getRegisteredItem(name);
  if (!item) notFound();
  const layout = item.meta?.featureKit?.layout;
  const baseName = name.replace(/-workspace$/, "");
  const single = getRegisteredItem(baseName);
  const workspace = getRegisteredItem(`${baseName}-workspace`);
  const kit = item.meta?.featureKit?.kit;
  const docsHref =
    kit === "field-kit" && baseName !== "field-kit" && baseName !== "field-kit-core"
      ? `/docs/kits/field-kit/basic-fields/${baseName.replace(/^field-/, "")}`
      : kit
        ? `/docs/kits/${kit}`
        : "/docs";

  return (
    <div className="content-space flex-1 min-w-0">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b pb-6">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 border border-border bg-secondary/25 px-2.5 py-1 font-mono text-xs text-muted-foreground">
            <Puzzle aria-hidden className="size-3.5" />
            {baseName === kit
              ? "Full kit"
              : baseName.endsWith("-core")
                ? "Shared core"
                : "Subcomponent"}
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
