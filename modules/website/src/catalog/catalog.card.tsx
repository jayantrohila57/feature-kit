import { getRegisteredItem, getRegisteredItems, type RegistryCatalogItem } from "@modules/registry";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

export function RegistryIllustration({ name }: { name: string }) {
  const type = name.replace(/-workspace$/, "");
  return (
    <div
      className="relative flex h-20 items-center justify-center overflow-hidden rounded-md bg-secondary/55 text-muted-foreground"
      aria-hidden="true"
    >
      <div className="absolute inset-0 [background-image:radial-gradient(currentColor_0.65px,transparent_0.65px)] [background-size:12px_12px] [mask-image:radial-gradient(ellipse,black,transparent_78%)] opacity-20" />
      <svg
        aria-hidden="true"
        viewBox="0 0 128 64"
        className="relative h-16 w-full max-w-36"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {type === "form-kit" ? (
          <>
            <rect x="31" y="8" width="66" height="48" rx="4" opacity=".7" />
            <path d="M39 17h22M39 32h16" opacity=".7" />
            <rect x="39" y="21" width="50" height="7" rx="1.5" />
            <rect x="39" y="36" width="50" height="7" rx="1.5" />
            <rect
              x="66"
              y="47"
              width="23"
              height="5"
              rx="1.5"
              className="fill-primary/15 stroke-primary"
            />
          </>
        ) : type === "field-kit" || type === "field-kit-core" ? (
          <>
            <rect x="23" y="14" width="82" height="36" rx="4" opacity=".55" />
            <rect x="32" y="21" width="41" height="11" rx="2" />
            <rect x="32" y="37" width="64" height="7" rx="2" />
            <path d="M39 26h23" />
            <rect
              x="79"
              y="21"
              width="17"
              height="11"
              rx="2"
              className="fill-primary/15 stroke-primary"
            />
          </>
        ) : type === "field-checkbox" ? (
          <>
            <rect
              x="32"
              y="22"
              width="20"
              height="20"
              rx="3"
              className="fill-primary/15 stroke-primary"
            />
            <path d="m37 32 4 4 6-8" className="stroke-primary" />
            <path d="M59 30h38M59 36h25" opacity=".75" />
          </>
        ) : type === "field-switch" ? (
          <>
            <rect
              x="29"
              y="24"
              width="36"
              height="16"
              rx="8"
              className="fill-primary/15 stroke-primary"
            />
            <circle cx="57" cy="32" r="5.5" className="fill-primary stroke-primary" />
            <path d="M73 29h25M73 36h16" opacity=".75" />
          </>
        ) : type === "field-radio" ? (
          <>
            <circle cx="37" cy="23" r="6" className="stroke-primary" />
            <circle cx="37" cy="23" r="3" className="fill-primary stroke-primary" />
            <circle cx="37" cy="41" r="6" />
            <path d="M50 23h36M50 41h28" />
          </>
        ) : type === "field-select" ? (
          <>
            <rect x="26" y="14" width="76" height="15" rx="3" />
            <path d="M34 21h34M89 20l4 4 4-4" />
            <rect x="26" y="32" width="76" height="22" rx="3" opacity=".55" />
            <rect
              x="30"
              y="36"
              width="68"
              height="6"
              rx="1.5"
              className="fill-primary/15 stroke-primary"
            />
            <path d="M34 48h37" opacity=".6" />
          </>
        ) : type === "field-number" ? (
          <>
            <rect x="26" y="23" width="76" height="18" rx="3" />
            <path d="M44 23v18M84 23v18M32 32h6M89 32h8M93 28v8" />
            <path d="M59 29h8v6h-8" className="stroke-primary" />
          </>
        ) : type === "field-textarea" ? (
          <>
            <rect x="26" y="14" width="76" height="36" rx="3" />
            <path d="M34 22h55M34 29h42M34 36h48" opacity=".8" />
            <path d="M93 45l4-4" className="stroke-primary" />
          </>
        ) : (
          <>
            <rect x="26" y="22" width="76" height="20" rx="3" />
            <path d="M34 32h31" />
            <path d="M69 26v12" className="stroke-primary" />
          </>
        )}
      </svg>
    </div>
  );
}

export function RegistryCard({
  item,
  href,
}: {
  item: RegistryCatalogItem;
  href?: string | undefined;
}) {
  const isBoth =
    item.meta?.featureKit?.layout === "both" ||
    Boolean(getRegisteredItem(`${item.name}-workspace`));
  return (
    <Link
      href={href ?? `/kits/${encodeURIComponent(item.name)}`}
      className="group flex min-w-0 flex-col rounded-lg border bg-background p-2.5 transition-colors hover:border-primary/50 hover:bg-hover-surface focus-visible:outline-2 focus-visible:outline-ring"
    >
      <RegistryIllustration name={item.name} />
      <div className="flex flex-1 flex-col gap-1.5 px-1 pt-3 pb-1">
        <div className="flex items-center justify-between gap-2">
          <h3 className="min-w-0 text-sm font-medium">{item.title ?? item.name}</h3>
          <ArrowUpRight
            aria-hidden
            className="size-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-link"
          />
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {item.description ?? item.name}
        </p>
        <span className="mt-auto pt-2 text-[11px] font-medium text-link">
          {isBoth
            ? "Single app · Monorepo"
            : item.meta?.featureKit?.layout === "monorepo"
              ? "Monorepo"
              : "Single app"}
        </span>
      </div>
    </Link>
  );
}

export function RegistryCards({
  names,
  hrefByName,
}: {
  names: readonly string[];
  hrefByName?: Record<string, string>;
}) {
  const items = names.flatMap((name) => {
    const item = getRegisteredItem(name);
    return item ? [item] : [];
  });
  return (
    <div className="my-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <RegistryCard key={item.name} item={item} href={hrefByName?.[item.name]} />
      ))}
    </div>
  );
}

export function getCatalogCards() {
  const items = getRegisteredItems();
  return items.filter(
    (item) =>
      item.meta?.featureKit?.layout !== "monorepo" ||
      !items.some((other) => other.name === item.name.replace(/-workspace$/, "")),
  );
}
