"use client";

import { CodeField } from "@features/field-kit/fields/code";
import { DecimalField, parseDecimalInput } from "@features/field-kit/fields/decimal";
import { RangeField } from "@features/field-kit/fields/range";
import { TextField } from "@features/field-kit/fields/text";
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

const decimalExample = `import { DecimalField, parseDecimalInput } from "@/src/features/field-kit/fields/field-decimal";
import { useState } from "react";

export function Example() {
  const [amount, setAmount] = useState("12,50");
  const parsed = parseDecimalInput(amount, {
    locale: "de-DE",
    maxFractionDigits: 2,
    allowNegative: false,
  });

  return (
    <>
      <DecimalField
        label="Example amount"
        currency="EUR"
        locale="de-DE"
        value={amount}
        onValueChange={setAmount}
        required
        description="Try 12,50, a trailing comma, or an invalid letter. The original draft remains editable."
      />
      <output>{JSON.stringify(parsed)}</output>
    </>
  );
}`;

export function DecimalFieldPreview({ state = "Default" }: { state?: StateName }) {
  const [amount, setAmount] = useState("12,50");
  const parsed = parseDecimalInput(amount, {
    locale: "de-DE",
    maxFractionDigits: 2,
    allowNegative: false,
  });
  return (
    <DocsPreview
      mobileFirst
      registryItems={["field-decimal"]}
      title={`Decimal draft with explicit EUR locale · ${state}`}
      code={stateCode(decimalExample, "DecimalField", state)}
    >
      <DecimalField
        {...stateProps(state)}
        label="Example amount"
        currency="EUR"
        locale="de-DE"
        value={amount}
        onValueChange={setAmount}
        required
        description="Try 12,50, a trailing comma, or an invalid letter. The original draft remains editable."
      />
      <output
        aria-live="polite"
        className="mt-4 block whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
      >
        {JSON.stringify(parsed, null, 2)}
      </output>
    </DocsPreview>
  );
}

const codeExample = `import { CodeField } from "@/src/features/field-kit/fields/field-code";
import { useState } from "react";

export function Example() {
  const [code, setCode] = useState("");
  return (
    <>
      <CodeField
        label="Practice code"
        length={6}
        autoComplete="off"
        value={code}
        onValueChange={setCode}
        required
        description="Enter only sample digits, never a real verification code. Try a leading zero or pasted spaces."
      />
      <output>{code.length} of 6 digits</output>
    </>
  );
}`;

export function CodeFieldPreview({ state = "Default" }: { state?: StateName }) {
  const [code, setCode] = useState("");
  return (
    <DocsPreview
      mobileFirst
      registryItems={["field-code"]}
      title={`Six-digit local practice code · ${state}`}
      code={stateCode(codeExample, "CodeField", state)}
    >
      <CodeField
        {...stateProps(state)}
        label="Practice code"
        length={6}
        autoComplete="off"
        value={code}
        onValueChange={setCode}
        required
        description="Enter only sample digits, never a real verification code. Try a leading zero or pasted spaces."
      />
      <output aria-live="polite" className="mt-4 block rounded-md bg-secondary p-3 text-sm">
        {code.length} of 6 digits
      </output>
    </DocsPreview>
  );
}

const rangeExample = `import { RangeField } from "@/src/features/field-kit/fields/field-range";
import { useState } from "react";

export function Example() {
  const [intensity, setIntensity] = useState(35);
  return (
    <RangeField
      label="Intensity"
      min={0}
      max={100}
      step={5}
      value={intensity}
      onValueChange={setIntensity}
      formatValue={(value) => \`\${value}%\`}
      description="Use the arrow keys or drag the thumb."
    />
  );
}`;

export function RangeFieldPreview({ state = "Default" }: { state?: StateName }) {
  const [intensity, setIntensity] = useState(35);
  return (
    <DocsPreview
      mobileFirst
      registryItems={["field-range"]}
      title={`Integer slider with five-point steps · ${state}`}
      code={stateCode(rangeExample, "RangeField", state)}
    >
      <RangeField
        {...stateProps(state)}
        label="Intensity"
        min={0}
        max={100}
        step={5}
        value={intensity}
        onValueChange={setIntensity}
        formatValue={(value) => `${value}%`}
        description="Use the arrow keys or drag the thumb."
      />
    </DocsPreview>
  );
}

const textExample = `import { TextField } from "@/src/features/field-kit/fields/field-text";
import { useState } from "react";

export function Example() {
  const [identifier, setIdentifier] = useState("");
  const isValid = /^[A-Z][A-Z0-9-]{2,11}$/.test(identifier);
  return (
    <>
      <TextField
        label="Sample identifier"
        value={identifier}
        onValueChange={setIdentifier}
        onBlur={() => setIdentifier((text) => text.trim().toUpperCase())}
        maxLength={12}
        description="Use 3–12 letters, digits or hyphens, beginning with a letter."
      />
      <output>{isValid ? "Matches the example format." : "Format does not match yet."}</output>
    </>
  );
}`;

export function TextTransformPreview() {
  const [identifier, setIdentifier] = useState("");
  const isValid = /^[A-Z][A-Z0-9-]{2,11}$/.test(identifier);
  return (
    <DocsPreview
      mobileFirst
      registryItems={["field-text"]}
      title="Normalize a sample identifier on blur"
      code={textExample}
    >
      <TextField
        label="Sample identifier"
        value={identifier}
        onValueChange={setIdentifier}
        onBlur={() => setIdentifier((text) => text.trim().toUpperCase())}
        maxLength={12}
        description="Use 3–12 letters, digits or hyphens, beginning with a letter."
      />
      <output aria-live="polite" className="mt-4 block rounded-md bg-secondary p-3 text-sm">
        {isValid ? "Matches the example format." : "Format does not match yet."}
      </output>
    </DocsPreview>
  );
}
