"use client";

import {
  ColorPaletteField,
  type ColorPaletteOption,
} from "@features/field-kit/fields/color-palette";
import { CurrencyField, formatCurrencyDraft } from "@features/field-kit/fields/currency";
import { useState } from "react";
import { DocsPreview } from "./preview.panel";

const states = [
  { name: "Default", props: {}, code: "" },
  { name: "Disabled", props: { disabled: true }, code: " disabled" },
  { name: "Read only", props: { readOnly: true }, code: " readOnly" },
  { name: "Loading", props: { loading: true }, code: " loading" },
  { name: "Error", props: { error: "Review this value." }, code: ' error="Review this value."' },
] as const;
type StateName = (typeof states)[number]["name"];

function stateProps(active: StateName) {
  return states.find((state) => state.name === active)?.props ?? {};
}
function stateCode(example: string, component: string, active: StateName) {
  const suffix = states.find((state) => state.name === active)?.code ?? "";
  return example.replace(`<${component}`, `<${component}${suffix}`);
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
        onValueChange={setDraft} required
        description="Edit the raw amount. The formatted amount never converts or rounds it." />
      <output>{JSON.stringify(result)}</output>
    </>
  );
}`;

export function CurrencyFieldPreview({ state = "Default" }: { state?: StateName }) {
  const [draft, setDraft] = useState("9007199254740993.25");
  const result = formatCurrencyDraft(draft, {
    currency: "USD",
    locale: "en-US",
    maxFractionDigits: 2,
    allowNegative: false,
  });
  return (
    <DocsPreview
      mobileFirst
      title={`Exact currency, including values above JavaScript's safe integer range · ${state}`}
      registryItems={["field-currency"]}
      code={stateCode(currencyCode, "CurrencyField", state)}
    >
      <CurrencyField
        {...stateProps(state)}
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
  { value: "ocean", label: "Ocean", description: "Blue accent", color: "#2563eb" },
  { value: "fern", label: "Fern", description: "Green accent", color: "#15803d" },
  { value: "sand", label: "Sand", description: "Warm neutral", color: "#f4e4c7" },
  { value: "slate", label: "Slate", description: "Unavailable choice", color: "#475569", disabled: true },
] as const;
export function Example() {
  const [color, setColor] = useState<string | null>("ocean");
  return <ColorPaletteField name="accent" label="Accent" options={palette}
    value={color} onValueChange={setColor} required
    description="Use the arrow keys to change the selection. The value is an application-owned token, not a CSS color." />;
}`;

export function ColorPaletteFieldPreview({ state = "Default" }: { state?: StateName }) {
  const [color, setColor] = useState<string | null>("ocean");
  return (
    <DocsPreview
      mobileFirst
      title={`Named color tokens with keyboard-selectable radio choices · ${state}`}
      registryItems={["field-color-palette"]}
      code={stateCode(paletteCode, "ColorPaletteField", state)}
    >
      <ColorPaletteField
        {...stateProps(state)}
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
