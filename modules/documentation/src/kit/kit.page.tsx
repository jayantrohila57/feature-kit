import {
  getRegisteredItem,
  getRegisteredItems,
  getRegistryItemRole,
  getRegistryItemRoleLabel,
  type RegistryCatalogItem,
} from "@modules/registry";
import { RegistryCards } from "@modules/website/catalog";
import { buttonVariants } from "@packages/ui/components/button";
import { ArrowLeft, BookOpen, ExternalLink, FileCode, Package, Puzzle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { source } from "../content/index";
import { InstallPanel } from "../install/index";
import { docsMarkdownApiPath } from "../markdown/index";
import { getMDXComponents, MdxLink } from "../mdx/index";
import { getDocHeadingAliases } from "../mdx/mdx.components";
import { DocsToc, DocsTocProvider } from "../page/page.toc";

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
    ...(kitGuideSlug(item)
      ? {
          alternates: {
            types: {
              "text/plain": [
                { url: docsMarkdownApiPath(kitGuideSlug(item)), title: "Markdown guide" },
              ],
            },
          },
        }
      : {}),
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

/** Reuse the authored guide for both registry variants. The selected item still
 * controls its own installation, not the guide's default registry card. */
function kitGuideSlug(item: RegistryCatalogItem): string[] | undefined {
  const kit = item.meta?.featureKit?.kit;
  const baseName = item.name.replace(/-workspace$/, "");
  if (getRegistryItemRole(item) === "kit" && (kit === "field-kit" || kit === "form-kit")) {
    return ["kits", kit];
  }
  if (
    getRegistryItemRole(item) === "plugin" &&
    kit === "field-kit" &&
    baseName.startsWith("field-") &&
    !baseName.startsWith("field-kit-")
  ) {
    const slug = ["kits", "field-kit", "basic-fields", baseName.slice("field-".length)];
    return source.getPage(slug) ? slug : undefined;
  }
  return undefined;
}

async function KitOverview({ item }: { item: RegistryCatalogItem }) {
  const slug = kitGuideSlug(item);
  const guide = slug && source.getPage(slug);
  if (!guide) notFound();
  const { body: MDX, toc } = await guide.data.load();
  return (
    <DocsTocProvider toc={toc}>
      <div className="grid min-w-0 items-start xl:grid-cols-[minmax(0,1fr)_var(--docs-toc-width)]">
        <article className="min-w-0 bg-background xl:border-e xl:border-border">
          <DocsToc toc={toc} mobile />
          <div className="mdx-content">
            <MDX
              components={getMDXComponents(
                {
                  a: ({ href, ...props }) => (
                    <MdxLink href={href ? source.resolveHref(href, guide) : undefined} {...props} />
                  ),
                  // Preserve the guide's separate required/optional cards while the
                  // selected registry item gets its exact layout-specific install.
                  // biome-ignore lint/correctness/noComponentHookFactories: static MDX render for this registry entry
                  RegistryCards: ({ names, hrefByName }) => {
                    const baseName = item.name.replace(/-workspace$/, "");
                    const remaining = names.filter((name: string) => name !== baseName);
                    return names.includes(baseName) ? (
                      <>
                        <KitInstallation item={item} embedded />
                        {remaining.length > 0 && (
                          <RegistryCards names={remaining} hrefByName={hrefByName} />
                        )}
                      </>
                    ) : (
                      <RegistryCards names={names} hrefByName={hrefByName} />
                    );
                  },
                },
                getDocHeadingAliases(guide.url),
              )}
            />
          </div>
        </article>
        <DocsToc toc={toc} />
      </div>
    </DocsTocProvider>
  );
}

export default async function KitPage({ params }: KitPageProps) {
  const { name } = await params;
  const item = getRegisteredItem(name);
  if (!item) notFound();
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
      {kitGuideSlug(item) ? <KitOverview item={item} /> : <KitInstallation item={item} />}
    </div>
  );
}

function KitInstallation({
  item,
  embedded = false,
}: {
  item: RegistryCatalogItem;
  embedded?: boolean;
}) {
  const layout = item.meta?.featureKit?.layout;
  const baseName = item.name.replace(/-workspace$/, "");
  const single = getRegisteredItem(baseName);
  const workspace = getRegisteredItem(`${baseName}-workspace`);
  return (
    <div
      className={
        embedded
          ? "grid min-w-0 gap-8 py-6"
          : "grid min-w-0 gap-8 py-6 xl:grid-cols-[minmax(0,1fr)_20rem]"
      }
    >
      <div className="min-w-0">
        {!embedded && <h2 className="text-xl font-semibold">Installation</h2>}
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
              Install these in their own configured feature workspaces. Expose the documented public
              exports and add workspace package dependencies before installing.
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
            <ul className="max-h-80 divide-y overflow-y-auto font-mono text-xs" data-lenis-prevent>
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
  );
}
