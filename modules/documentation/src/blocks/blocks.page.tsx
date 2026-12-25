import { getRegisteredItems } from "@modules/registry";
import { ArrowUpRight, Building2, KeyRound, UserRound } from "lucide-react";
import Link from "next/link";

const categories = [
  { name: "Account", Icon: UserRound },
  { name: "Authentication", Icon: KeyRound },
  { name: "Workspace", Icon: Building2 },
] as const;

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
        {categories.map(({ name, Icon }) => {
          const blocks = entries.filter((entry) => getCategory(entry.meta) === name);
          return blocks.length ? (
            <section key={name} aria-label={name} className="space-y-3">
              <h2 className="text-lg font-semibold">{name}</h2>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {blocks.map((item) => (
                  <Link
                    key={item.name}
                    href={`/docs/blocks/${item.name.replace(/^block-/, "")}`}
                    className="group flex min-w-0 flex-col rounded-lg border border-border p-4 hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <div
                      className="mb-4 flex h-24 items-center justify-center gap-3 rounded-md bg-secondary/50 p-3"
                      aria-hidden
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-md border bg-background text-link">
                        <Icon className="size-5" />
                      </span>
                      <div className="w-full max-w-28 space-y-1.5">
                        <div className="h-2 w-1/2 rounded-sm bg-border" />
                        <div className="h-5 rounded-sm border bg-background" />
                        <div className="h-5 rounded-sm border bg-background" />
                        <div className="ms-auto h-3 w-1/2 rounded-sm bg-primary/35" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold">{item.title ?? item.name}</h3>
                      <ArrowUpRight
                        aria-hidden
                        className="size-4 shrink-0 text-muted-foreground group-hover:text-link"
                      />
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
                  </Link>
                ))}
              </div>
            </section>
          ) : null;
        })}
      </div>
    </div>
  );
}
