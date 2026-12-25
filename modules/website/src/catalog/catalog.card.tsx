import {
  getRegisteredItem,
  getRegisteredItems,
  getRegistryItemRole,
  getRegistryItemRoleLabel,
  type RegistryCatalogItem,
} from "@modules/registry";
import { cn } from "@packages/ui/lib/utils";
import {
  AlignLeft,
  ArrowRight,
  Box,
  CalendarClock,
  CalendarDays,
  CalendarRange,
  CircleDollarSign,
  CircleDot,
  GripHorizontal,
  Hash,
  KeyRound,
  Layers3,
  List,
  ListChecks,
  Search,
  SlidersHorizontal,
  SquareCheck,
  ToggleRight,
  Type,
} from "lucide-react";
import Link from "next/link";

export function RegistryIllustration({ name }: { name: string }) {
  const type = name.replace(/-workspace$/, "");
  return (
    <div
      className="relative flex min-h-20 items-center justify-center overflow-hidden bg-secondary/40 text-muted-foreground"
      aria-hidden="true"
    >
      <div className="absolute inset-0 [background-image:radial-gradient(currentColor_0.65px,transparent_0.65px)] [background-size:12px_12px] opacity-20" />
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
        ) : type === "block-account-settings" ? (
          <>
            <rect x="24" y="10" width="80" height="44" rx="3" />
            <path d="M45 10v44M31 18h8M31 24h8M52 17h30M52 32h18" />
            <rect x="52" y="21" width="44" height="7" rx="1" />
            <rect x="52" y="35" width="44" height="7" rx="1" />
            <rect
              x="78"
              y="46"
              width="18"
              height="4"
              rx="1"
              className="fill-primary/15 stroke-primary"
            />
          </>
        ) : type === "block-sign-in" ? (
          <>
            <rect x="33" y="8" width="62" height="48" rx="3" />
            <circle cx="64" cy="17" r="4" className="stroke-primary" />
            <rect x="40" y="25" width="48" height="8" rx="1.5" />
            <rect x="40" y="36" width="48" height="8" rx="1.5" />
            <path d="M44 40h3m3 0h3m3 0h3" />
            <rect
              x="40"
              y="47"
              width="48"
              height="5"
              rx="1"
              className="fill-primary/15 stroke-primary"
            />
          </>
        ) : type === "block-sign-up" ? (
          <>
            <rect x="31" y="7" width="66" height="50" rx="3" />
            <path d="M38 13h22m9 0h18m-9-4v8" className="stroke-primary" />
            <rect x="38" y="19" width="52" height="7" rx="1" />
            <rect x="38" y="29" width="52" height="7" rx="1" />
            <rect x="38" y="39" width="52" height="7" rx="1" />
            <rect
              x="68"
              y="50"
              width="22"
              height="4"
              rx="1"
              className="fill-primary/15 stroke-primary"
            />
          </>
        ) : type === "block-password-reset" ? (
          <>
            <rect x="29" y="12" width="70" height="40" rx="3" />
            <rect x="55" y="18" width="18" height="10" rx="2" className="stroke-primary" />
            <path d="m55 19 9 6 9-6" className="stroke-primary" />
            <rect x="38" y="32" width="52" height="7" rx="1.5" />
            <rect
              x="38"
              y="43"
              width="52"
              height="5"
              rx="1.5"
              className="fill-primary/15 stroke-primary"
            />
          </>
        ) : type === "block-workspace-setup" ? (
          <>
            <rect x="24" y="8" width="80" height="48" rx="3" />
            <path d="M24 18h80m-59 0v38M31 24h7m-7 7h7m-7 7h7M52 24h22M52 38h15" />
            <rect x="52" y="28" width="44" height="7" rx="1" />
            <rect
              x="52"
              y="41"
              width="19"
              height="6"
              rx="1"
              className="fill-primary/15 stroke-primary"
            />
            <rect x="76" y="41" width="20" height="6" rx="1" />
            <path d="M84 51h12" className="stroke-primary" />
          </>
        ) : type === "component-button" ? (
          <>
            <rect
              x="27"
              y="20"
              width="74"
              height="25"
              rx="3"
              className="fill-primary/15 stroke-primary"
            />
            <path d="M38 32h35m9-4 5 4-5 4" className="stroke-primary" />
          </>
        ) : type === "component-skeleton" ? (
          <>
            <circle cx="35" cy="24" r="9" className="fill-current opacity-20" />
            <rect x="51" y="16" width="43" height="6" rx="3" className="fill-current opacity-20" />
            <rect
              x="51"
              y="27"
              width="29"
              height="5"
              rx="2.5"
              className="fill-current opacity-15"
            />
            <rect
              x="26"
              y="40"
              width="68"
              height="7"
              rx="3.5"
              className="fill-current opacity-20"
            />
          </>
        ) : type === "form-kit-layout" ? (
          <>
            <rect x="28" y="8" width="72" height="48" rx="3" />
            <path d="M28 20h72M28 44h72M51 20v24M35 14h24" />
            <rect x="58" y="25" width="34" height="7" rx="1.5" />
            <rect x="58" y="35" width="34" height="5" rx="1.5" />
            <rect
              x="75"
              y="48"
              width="17"
              height="5"
              rx="1"
              className="fill-primary/15 stroke-primary"
            />
          </>
        ) : type === "field-kit-config" || type === "form-kit-config" ? (
          <>
            <rect x="20" y="12" width="37" height="40" rx="3" />
            <path d="m32 23-5 4 5 4m12-8 5 4-5 4M37 22l-3 12" className="stroke-primary" />
            <path d="M60 32h8m-3-3 3 3-3 3" />
            <rect x="73" y="16" width="35" height="13" rx="2" />
            <rect
              x="73"
              y="35"
              width="35"
              height="13"
              rx="2"
              className="fill-primary/15 stroke-primary"
            />
            <path d="M80 22h14M80 41h20" />
          </>
        ) : type === "component-provider" ? (
          <>
            <rect x="25" y="12" width="78" height="40" rx="3" strokeDasharray="3 3" />
            <rect
              x="33"
              y="20"
              width="62"
              height="24"
              rx="3"
              className="fill-primary/15 stroke-primary"
            />
            <path d="M43 29h18m-18 6h11m20-6h10m-10 6h14" />
          </>
        ) : type === "field-kit-core" ? (
          <>
            <rect x="23" y="14" width="82" height="36" rx="2" opacity=".65" />
            <path d="M23 23h82M23 41h82M40 23v18" />
            <rect
              x="47"
              y="28"
              width="45"
              height="7"
              rx="1"
              className="fill-primary/15 stroke-primary"
            />
            <path d="M29 32h5M47 46h38" opacity=".75" />
          </>
        ) : type === "field-kit" ? (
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
        ) : type === "field-date-time" ? (
          <>
            <rect x="28" y="15" width="49" height="36" rx="3" />
            <path d="M28 25h49M39 12v8M66 12v8M39 33h7M54 33h7M39 41h7" />
            <circle cx="88" cy="39" r="13" className="fill-background stroke-primary" />
            <path d="M88 31v8l5 3" className="stroke-primary" />
          </>
        ) : type === "field-checkbox-group" ? (
          <>
            <rect
              x="30"
              y="12"
              width="10"
              height="10"
              rx="1"
              className="fill-primary/15 stroke-primary"
            />
            <path d="m32 17 2 2 4-4" className="stroke-primary" />
            <rect x="30" y="27" width="10" height="10" rx="1" />
            <rect
              x="30"
              y="42"
              width="10"
              height="10"
              rx="1"
              className="fill-primary/15 stroke-primary"
            />
            <path d="m32 47 2 2 4-4" className="stroke-primary" />
            <path d="M47 17h43M47 32h32M47 47h39" />
          </>
        ) : type === "field-date-range" ? (
          <>
            <rect x="26" y="20" width="32" height="24" rx="2" />
            <rect x="70" y="20" width="32" height="24" rx="2" />
            <path d="M26 26h32M70 26h32M34 33h15M78 33h15M58 32h12" />
            <path d="m64 29 4 3-4 3" className="stroke-primary" />
          </>
        ) : type === "field-quarter" ? (
          <>
            <rect x="32" y="12" width="64" height="40" rx="2" />
            <path d="M32 22h64M64 22v30M32 37h64" />
            <rect
              x="64"
              y="22"
              width="32"
              height="15"
              rx="1"
              className="fill-primary/15 stroke-primary"
            />
          </>
        ) : type === "field-decimal" ? (
          <>
            <rect x="24" y="22" width="80" height="20" rx="3" />
            <path d="M34 28h8v8h-8zM46 28h8v8h-8zM63 28h8v8h-8zM75 28h8v8h-8zM92 27v10" />
            <circle cx="58.5" cy="36" r="1" className="fill-primary stroke-primary" />
          </>
        ) : type === "field-code" ? (
          <>
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <rect
                key={n}
                x={23 + n * 14}
                y="24"
                width="12"
                height="16"
                rx="2"
                className={n === 3 ? "fill-primary/15 stroke-primary" : undefined}
              />
            ))}
            <path d="M40 32h6M54 32h6M68 32h6" />
          </>
        ) : type === "field-range" ? (
          <>
            <path d="M24 32h80M24 28v8M104 28v8" />
            <path d="M24 32h52" className="stroke-primary" strokeWidth="2" />
            <circle cx="76" cy="32" r="5" className="fill-background stroke-primary" />
          </>
        ) : type === "field-searchable-select" ? (
          <>
            <rect x="25" y="12" width="78" height="16" rx="2" />
            <circle cx="35" cy="19" r="3" className="stroke-primary" />
            <path d="m37 21 3 3M46 20h35" />
            <rect x="25" y="32" width="78" height="20" rx="2" />
            <rect
              x="30"
              y="35"
              width="68"
              height="7"
              rx="1"
              className="fill-primary/15 stroke-primary"
            />
            <path d="M34 39h34M34 48h46" />
          </>
        ) : type === "field-toggle-group" ? (
          <>
            <rect x="25" y="22" width="78" height="20" rx="2" />
            <path d="M51 22v20M77 22v20M32 32h12M84 32h12" />
            <rect x="51" y="22" width="26" height="20" className="fill-primary/15 stroke-primary" />
            <path d="m59 32 4 4 6-8" className="stroke-primary" />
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

const registryIcons = {
  "form-kit": ListChecks,
  "field-kit": Box,
  "field-kit-core": Layers3,
  "field-text": Type,
  "field-number": Hash,
  "field-textarea": AlignLeft,
  "field-checkbox": SquareCheck,
  "field-switch": ToggleRight,
  "field-select": List,
  "field-radio": CircleDot,
  "field-date-time": CalendarClock,
  "field-checkbox-group": ListChecks,
  "field-date-range": CalendarRange,
  "field-quarter": CalendarDays,
  "field-decimal": CircleDollarSign,
  "field-code": KeyRound,
  "field-range": SlidersHorizontal,
  "field-searchable-select": Search,
  "field-toggle-group": GripHorizontal,
} as const;

export function RegistryCard({
  item,
  href,
  connected = false,
}: {
  item: RegistryCatalogItem;
  href?: string | undefined;
  connected?: boolean;
}) {
  const canonical = item.name.replace(/-workspace$/, "");
  const kind = getRegistryItemRoleLabel(item);
  const Icon = registryIcons[canonical as keyof typeof registryIcons] ?? Box;
  const isBoth =
    item.meta?.featureKit?.layout === "both" ||
    Boolean(getRegisteredItem(`${canonical}-workspace`));
  return (
    <Link
      href={href ?? `/kits/${encodeURIComponent(item.name)}`}
      className={cn(
        "group flex min-w-0 cursor-pointer flex-col bg-background transition-colors hover:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
        !connected && "border border-border",
      )}
    >
      <div className="flex min-h-[var(--chrome-row-height)] items-stretch border-b border-border bg-secondary/20">
        <span className="chrome-icon-cell border-e border-border text-link" aria-hidden>
          <Icon className="size-4" />
        </span>
        <span className="flex min-w-0 flex-1 items-center px-3 text-sm font-semibold group-hover:text-link">
          {item.title ?? item.name}
        </span>
        <span
          className="chrome-icon-cell border-s border-border text-muted-foreground group-hover:text-link"
          aria-hidden
        >
          <ArrowRight className="size-4" />
        </span>
      </div>
      <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_6rem] sm:grid-cols-[minmax(0,1fr)_7.5rem]">
        <div className="flex min-w-0 flex-col gap-2 px-3 py-3">
          <span className="font-mono text-[11px] font-medium uppercase tracking-wide text-link">
            {kind}
          </span>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {item.description ?? item.name}
          </p>
        </div>
        <div className="grid min-w-0 border-s border-border">
          <RegistryIllustration name={item.name} />
        </div>
      </div>
      <div className="flex min-h-[var(--chrome-row-height)] items-center gap-2 border-t border-border px-3 text-xs text-muted-foreground">
        <span className="size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
        {isBoth
          ? "Single app · Monorepo"
          : item.meta?.featureKit?.layout === "monorepo"
            ? "Monorepo"
            : "Single app"}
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
    <div
      data-slot="registry-cards"
      className={cn(
        "my-4 grid min-w-0 gap-px border border-border bg-border",
        items.length > 1 && "sm:grid-cols-2",
      )}
    >
      {items.map((item) => (
        <RegistryCard connected key={item.name} item={item} href={hrefByName?.[item.name]} />
      ))}
    </div>
  );
}

export function getCatalogCards() {
  const items = getRegisteredItems().filter((item) => getRegistryItemRole(item) !== "block");
  return items.filter(
    (item) =>
      item.meta?.featureKit?.layout !== "monorepo" ||
      !items.some((other) => other.name === item.name.replace(/-workspace$/, "")),
  );
}
