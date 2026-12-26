import { getRegisteredItem, getRegisteredItems } from "@modules/registry";
import { RegistryCards } from "@modules/website/catalog";
import Link from "next/link";

const categories = ["Account", "Authentication", "Workspace"] as const;

function getCategory(meta: unknown): string | undefined {
  if (typeof meta !== "object" || meta === null || !("blockCategory" in meta)) return;
  return typeof meta.blockCategory === "string" ? meta.blockCategory : undefined;
}

export default function BlocksPage() {
  const entries = getRegisteredItems().filter(
    (item) => item.meta?.featureKit?.kit === "blocks" && item.meta.featureKit.layout === "single",
  );
  return (
    <main id="main-content" tabIndex={-1} className="site-container content-space flex-1">
      <header className="space-y-3 border-b border-border pb-6">
        <p className="text-xs font-medium uppercase tracking-wide text-link">Compositions</p>
        <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
          Browse blocks
        </h1>
        <p className="max-w-xl text-base text-muted-foreground">
          Browse production-shaped forms assembled from reusable fields. Each guide includes JSX and
          object-configuration examples; the JSX registry block is installable and the object-based
          version uses optional configuration. See{" "}
          <Link className="text-link underline underline-offset-4" href="/docs/blocks">
            Block integration
          </Link>{" "}
          for workspace and dependency guidance.
        </p>
      </header>
      <div className="space-y-8 py-6">
        {categories.map((name) => {
          const blocks = entries.filter((entry) => getCategory(entry.meta) === name);
          return blocks.length ? (
            <section key={name} aria-label={name} className="space-y-3">
              <h2 className="text-lg font-semibold">{name}</h2>
              <div className="grid min-w-0 gap-4 sm:grid-cols-2">
                {blocks.map((item) => (
                  <div key={item.name} data-block-gallery-card className="min-w-0">
                    <RegistryCards
                      names={[item.name]}
                      hrefByName={{
                        [item.name]: `/docs/blocks/${item.name.replace(/^block-/, "")}`,
                      }}
                    />
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-xs">
                      <span className="text-muted-foreground">JSX registry:</span>
                      <Link
                        className="text-link underline underline-offset-4"
                        href={`/kits/${item.name}`}
                      >
                        Single app
                      </Link>
                      {getRegisteredItem(`${item.name}-workspace`) ? (
                        <Link
                          className="text-link underline underline-offset-4"
                          href={`/kits/${item.name}-workspace`}
                        >
                          Monorepo
                        </Link>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : null;
        })}
      </div>
    </main>
  );
}
