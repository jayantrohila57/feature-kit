"use client";

import {
  ColorPaletteField,
  type ColorPaletteOption,
} from "@features/field-kit/fields/color-palette";
import { CurrencyField, formatCurrencyDraft } from "@features/field-kit/fields/currency";
import { Button } from "@packages/ui/components/button";
import { useState } from "react";
import { DocsPreview } from "./preview.panel";

const states = [
  { name: "Default", props: {} },
  { name: "Disabled", props: { disabled: true } },
  { name: "Read only", props: { readOnly: true } },
  { name: "Loading", props: { loading: true } },
  { name: "Error", props: { error: "Review this value." } },
] as const;
type StateName = (typeof states)[number]["name"];

function StatePicker({
  active,
  onChange,
}: {
  active: StateName;
  onChange: (value: StateName) => void;
}) {
  return (
    <fieldset className="mb-4 flex flex-wrap gap-2">
      <legend className="sr-only">Field state</legend>
      {states.map(({ name }) => (
        <Button
          key={name}
          type="button"
          size="sm"
          variant={active === name ? "secondary" : "outline"}
          aria-pressed={active === name}
          onClick={() => onChange(name)}
        >
          {name}
        </Button>
      ))}
    </fieldset>
  );
}

function stateProps(active: StateName) {
  return states.find((state) => state.name === active)?.props ?? {};
}

const currencyCode = `import { CurrencyField, formatCurrencyDraft } from "@/src/features/field-kit/fields/field-currency";
import { useState } from "react";

export function Example() {
  const [draft, setDraft] = useState("9007199254740993.25");
  const result = formatCurrencyDraft(draft, {
    currency: "USD",
    locale: "en-US",
    maxFractionDigits: 2,
    allowNegative: false,
  });
  return (
    <>
      <CurrencyField label="Example amount" currency="USD" locale="en-US"
        maxFractionDigits={2} allowNegative={false} value={draft}
        onValueChange={setDraft} required />
      <output>{JSON.stringify(result)}</output>
    </>
  );
}`;

export function CurrencyFieldPreview() {
  const [draft, setDraft] = useState("9007199254740993.25");
  const [active, setActive] = useState<StateName>("Default");
  const result = formatCurrencyDraft(draft, {
    currency: "USD",
    locale: "en-US",
    maxFractionDigits: 2,
    allowNegative: false,
  });
  return (
    <DocsPreview
      mobileFirst
      title="Exact currency, including values above JavaScript's safe integer range"
      registryItems={["field-currency"]}
      code={currencyCode}
    >
      <StatePicker active={active} onChange={setActive} />
      <CurrencyField
        {...stateProps(active)}
        label="Example amount"
        currency="USD"
        locale="en-US"
        maxFractionDigits={2}
        allowNegative={false}
        value={draft}
        onValueChange={setDraft}
        required
        description="Edit the raw amount. The formatted amount never converts or rounds it."
      />
      <output
        aria-live="polite"
        className="mt-4 block whitespace-pre-wrap break-all rounded-md bg-secondary p-3 font-mono text-xs"
      >
        {JSON.stringify(result, null, 2)}
      </output>
    </DocsPreview>
  );
}

const palette = [
  { value: "ocean", label: "Ocean", description: "Blue accent", color: "#2563eb" },
  { value: "fern", label: "Fern", description: "Green accent", color: "#15803d" },
  { value: "sand", label: "Sand", description: "Warm neutral", color: "#f4e4c7" },
  {
    value: "slate",
    label: "Slate",
    description: "Unavailable choice",
    color: "#475569",
    disabled: true,
  },
] as const satisfies readonly ColorPaletteOption[];

const paletteCode = `import { ColorPaletteField } from "@/src/features/field-kit/fields/field-color-palette";
import { useState } from "react";

const palette = [
  { value: "ocean", label: "Ocean", color: "#2563eb" },
  { value: "fern", label: "Fern", color: "#15803d" },
  { value: "sand", label: "Sand", color: "#f4e4c7" },
  { value: "slate", label: "Slate", color: "#475569", disabled: true },
] as const;
export function Example() {
  const [color, setColor] = useState<string | null>("ocean");
  return <ColorPaletteField name="accent" label="Accent" options={palette}
    value={color} onValueChange={setColor} required />;
}`;

export function ColorPaletteFieldPreview() {
  const [color, setColor] = useState<string | null>("ocean");
  const [active, setActive] = useState<StateName>("Default");
  return (
    <DocsPreview
      mobileFirst
      title="Named color tokens with keyboard-selectable radio choices"
      registryItems={["field-color-palette"]}
      code={paletteCode}
    >
      <StatePicker active={active} onChange={setActive} />
      <ColorPaletteField
        {...stateProps(active)}
        name="accent"
        label="Accent"
        options={palette}
        value={color}
        onValueChange={setColor}
        required
        description="Use the arrow keys to change the selection. The value is an application-owned token, not a CSS color."
      />
      <output aria-live="polite" className="mt-4 block rounded-md bg-secondary p-3 text-sm">
        Selected token: {color ?? "None"}
      </output>
    </DocsPreview>
  );
}
