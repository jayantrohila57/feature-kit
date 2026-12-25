import { getRegisteredItems } from "@modules/registry";
import { RegistryCards } from "@modules/website/catalog";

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
    <div className="site-container content-space flex-1">
      <header className="space-y-3 border-b border-border pb-6">
        <p className="text-xs font-medium uppercase tracking-wide text-link">Compositions</p>
        <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">Blocks</h1>
        <p className="max-w-xl text-base text-muted-foreground">
          Production-shaped forms assembled from reusable fields. Preview, inspect and install the
          exact source without tying your project to a backend provider.
        </p>
      </header>
      <div className="space-y-8 py-6">
        {categories.map((name) => {
          const blocks = entries.filter((entry) => getCategory(entry.meta) === name);
          return blocks.length ? (
            <section key={name} aria-label={name} className="space-y-3">
              <h2 className="text-lg font-semibold">{name}</h2>
              <RegistryCards
                names={blocks.map((item) => item.name)}
                hrefByName={Object.fromEntries(
                  blocks.map((item) => [
                    item.name,
                    `/docs/blocks/${item.name.replace(/^block-/, "")}`,
                  ]),
                )}
              />
            </section>
          ) : null;
        })}
      </div>
    </div>
  );
}
