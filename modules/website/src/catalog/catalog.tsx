import {
  getRegistryDependencyNames,
  getRegistryItemRole,
  isFieldPlugin,
  type RegistryCatalogItem,
} from "@modules/registry";
import { buttonVariants } from "@packages/ui/components/button";
import { cn } from "@packages/ui/lib/utils";
import { ArrowDownToLine, BookOpen, PackageOpen } from "lucide-react";
import Link from "next/link";
import { getCatalogCards, RegistryCard } from "./catalog.card";
import { layeredSurfaceHeader } from "./catalog.layered-surface";
import { SiteLinkCardGroup } from "./catalog.link-card";

export default function CatalogPage() {
  const items = getCatalogCards();
  const kits = items.filter((item) => getRegistryItemRole(item) === "kit");
  const plugins = items.filter(
    (item) => getRegistryItemRole(item) === "plugin" && !isFieldPlugin(item),
  );
  const fields = items.filter(isFieldPlugin);
  const cores = items.filter((item) => getRegistryItemRole(item) === "core");

  function capabilityGroup(title: string, capabilities: RegistryCatalogItem[]) {
    if (capabilities.length === 0) return null;
    return (
      <SiteLinkCardGroup
        surface
        columns={2}
        className="my-0"
        header={
          <h4
            className={cn(
              layeredSurfaceHeader,
              "border-b border-border px-3 py-2 text-sm font-semibold text-muted-foreground sm:px-4",
            )}
          >
            {title}
          </h4>
        }
      >
        {capabilities.map((item) => (
          <RegistryCard key={item.name} item={item} compactCatalog />
        ))}
      </SiteLinkCardGroup>
    );
  }
  return (
    <div className="flex flex-1 flex-col">
      <div className="content-space flex-1 min-w-0">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b pb-8">
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-link">Registry</p>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Feature catalog</h1>
            <p className="mt-3 text-base text-muted-foreground">
              Choose a kit and its shared capabilities. All individual field plugins are documented
              separately.
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Cards list any layout restrictions.
            </p>
          </div>
          <a
            href="/r/registry.json"
            className={buttonVariants({ size: "default", variant: "outline" })}
          >
            <ArrowDownToLine aria-hidden /> Registry JSON
          </a>
        </header>
        <div className="flex flex-wrap items-center justify-between gap-2 py-5">
          <h2 className="text-sm font-semibold">Available kits</h2>
          <span dir="ltr" className="font-mono text-sm text-muted-foreground">
            {kits.length} kits · {cores.length} shared {cores.length === 1 ? "core" : "cores"} ·{" "}
            {fields.length} field plugins in the Plugins catalog
          </span>
        </div>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b pb-5">
          <p className="text-sm text-muted-foreground">
            Find individual field controls, their variants, and standalone or form usage.
          </p>
          <Link href="/plugins" className={buttonVariants({ variant: "outline" })}>
            Browse Plugins
          </Link>
        </div>
        {items.length ? (
          <div className="space-y-8">
            {kits.map((kit) => {
              const owner = kit.meta?.featureKit?.kit ?? kit.name;
              const included = new Set(getRegistryDependencyNames(kit));
              const shared = cores.filter((item) => item.meta?.featureKit?.kit === owner);
              const capabilities = plugins.filter((item) => item.meta?.featureKit?.kit === owner);
              const bundled = capabilities.filter((item) => included.has(item.name));
              const optional = capabilities.filter((item) => !included.has(item.name));
              return (
                <section
                  key={kit.name}
                  className="flex flex-col gap-[var(--site-gutter)] border-b pb-[var(--site-gutter)] last:border-b-0"
                  aria-label={kit.title ?? kit.name}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-xl font-semibold">{kit.title ?? kit.name}</h3>
                    <div className="flex flex-wrap items-center gap-3">
                      <Link
                        href={`/kits/${owner}/guide`}
                        className="text-sm font-medium text-link hover:bg-hover-surface hover:underline"
                      >
                        Read documentation
                      </Link>
                      <Link
                        href={`/kits/${encodeURIComponent(kit.name)}`}
                        className={buttonVariants({ variant: "outline" })}
                      >
                        Install full kit
                      </Link>
                    </div>
                  </div>
                  <SiteLinkCardGroup
                    surface
                    columns={2}
                    className="my-0"
                    header={
                      <h4
                        className={cn(
                          layeredSurfaceHeader,
                          "border-b border-border px-3 py-2 text-sm font-semibold text-muted-foreground sm:px-4",
                        )}
                      >
                        {shared.length ? "Full kit and shared core" : "Full kit"}
                      </h4>
                    }
                  >
                    <RegistryCard item={kit} href={`/kits/${owner}/guide`} compactCatalog />
                    {shared.map((item) => (
                      <RegistryCard key={item.name} item={item} compactCatalog />
                    ))}
                  </SiteLinkCardGroup>
                  {capabilityGroup("Included kit capabilities", bundled)}
                  {capabilityGroup("Optional kit capabilities", optional)}
                </section>
              );
            })}
          </div>
        ) : (
          <section className="bg-secondary/30 px-6 py-14 text-center" aria-labelledby="empty-title">
            <div className="mx-auto mb-4 flex size-12 items-center justify-center text-link">
              <PackageOpen aria-hidden className="size-6" strokeWidth={1.25} />
            </div>
            <h3 id="empty-title" className="text-xl font-semibold">
              No kits published yet
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              See the setup guide to prepare your project.
            </p>
            <Link
              href="/docs/installation#requirements"
              className={cn(buttonVariants({ size: "default" }), "mt-6")}
            >
              <BookOpen aria-hidden /> Get started
            </Link>
          </section>
        )}
      </div>
    </div>
  );
}
