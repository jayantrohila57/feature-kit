import { getRegisteredItems } from "@modules/registry";
import { buttonVariants } from "@packages/ui/components/button";
import { cn } from "@packages/ui/lib/utils";
import { ArrowDownToLine, BookOpen, PackageOpen } from "lucide-react";
import Link from "next/link";

export default function CatalogPage() {
  const items = getRegisteredItems();
  return (
    <div className="flex flex-1 flex-col">
      <main id="main-content" className="site-container section-space flex-1">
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
        <div className="flex items-center justify-between gap-3 py-5">
          <h2 className="text-sm font-semibold">Published entries</h2>
          <span className="font-mono text-sm text-muted-foreground">{items.length} available</span>
        </div>
        {items.length ? (
          <ul className="divide-y border-y">
            {items.map((item) => (
              <li
                key={item.name}
                className="flex flex-wrap items-center justify-between gap-4 py-5"
              >
                <div className="min-w-0">
                  <h3 className="font-medium">
                    <Link
                      href={`/kits/${encodeURIComponent(item.name)}`}
                      className="hover:text-link hover:underline"
                    >
                      {item.title ?? item.name}
                    </Link>
                    {item.meta?.featureKit?.layout && (
                      <span className="ms-2 rounded-sm border bg-secondary px-1.5 py-0.5 text-xs font-normal text-muted-foreground">
                        {item.meta.featureKit.layout === "single"
                          ? "Single app"
                          : item.meta.featureKit.layout === "monorepo"
                            ? "Monorepo"
                            : "Both layouts"}
                      </span>
                    )}
                  </h3>
                  <p className="mt-1 break-all text-muted-foreground text-sm">
                    {item.description ?? item.name}
                  </p>
                </div>
                <a
                  href={`/r/${encodeURIComponent(item.name)}.json`}
                  className={buttonVariants({ size: "default", variant: "outline" })}
                >
                  View registry item
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <section
            className="rounded-xl border border-dashed bg-secondary/65 px-6 py-14 text-center"
            aria-labelledby="empty-title"
          >
            <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-lg border bg-background text-link">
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
              href="/docs/getting-started/requirements"
              className={cn(buttonVariants({ size: "default" }), "mt-6")}
            >
              <BookOpen aria-hidden /> Get started
            </Link>
          </section>
        )}
      </main>
    </div>
  );
}
