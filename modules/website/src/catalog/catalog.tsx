import { buttonVariants } from "@packages/ui/components/button";
import { cn } from "@packages/ui/lib/utils";
import { ArrowDownToLine, BookOpen, PackageOpen } from "lucide-react";
import Link from "next/link";
import { getCatalogCards, RegistryCard } from "./catalog.card";

export default function CatalogPage() {
  const items = getCatalogCards();
  const kits = items.filter(
    (item) => item.name === item.meta?.featureKit?.kit || !item.meta?.featureKit?.kit,
  );
  return (
    <div className="flex flex-1 flex-col">
      <div className="content-space flex-1 min-w-0">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b pb-8">
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-link">Registry</p>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Feature catalog</h1>
            <p className="mt-3 text-base text-muted-foreground">
              Explore the reusable capabilities available to install into your own projects.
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
          <h2 className="text-sm font-semibold">Available kits and capabilities</h2>
          <span className="font-mono text-sm text-muted-foreground">
            {kits.length} kits · {items.length - kits.length} subcomponents
          </span>
        </div>
        {items.length ? (
          <div className="space-y-8">
            {kits.map((kit) => {
              const capabilities = items.filter(
                (item) => item.meta?.featureKit?.kit === kit.name && item.name !== kit.name,
              );
              return (
                <section
                  key={kit.name}
                  className="space-y-4 border-b pb-8 last:border-b-0"
                  aria-label={kit.title ?? kit.name}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-xl font-semibold">{kit.title ?? kit.name}</h3>
                    <Link
                      href={`/docs/kits/${kit.name}`}
                      className="text-sm font-medium text-link hover:bg-hover-surface hover:underline"
                    >
                      Read documentation
                    </Link>
                  </div>
                  <div className="grid border border-border">
                    <RegistryCard item={kit} connected />
                  </div>
                  {capabilities.length ? (
                    <div className="space-y-3 border-s border-border ps-4 sm:ps-6">
                      <h4 className="text-sm font-semibold text-muted-foreground">Subcomponents</h4>
                      <div className="grid gap-px border border-border bg-border sm:grid-cols-2">
                        {capabilities.map((item) => (
                          <RegistryCard connected key={item.name} item={item} />
                        ))}
                      </div>
                    </div>
                  ) : null}
                </section>
              );
            })}
          </div>
        ) : (
          <section
            className="rounded-xl border border-dashed bg-secondary/65 px-6 py-14 text-center"
            aria-labelledby="empty-title"
          >
            <div className="icon-box mx-auto mb-4 [--icon-box-size:3rem] [--icon-glyph-size:1.5rem] text-link">
              <PackageOpen aria-hidden className="size-6" strokeWidth={1.25} />
            </div>
            <h3 id="empty-title" className="text-xl font-semibold">
              No kits published yet
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              The registry foundation is ready for future capabilities. Until the first release, use
              the documentation to understand the installation model and prepare your project.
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
