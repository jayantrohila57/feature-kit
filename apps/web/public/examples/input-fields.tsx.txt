"use client";

import { CodeField } from "@features/field-kit/fields/code";
import { DecimalField, parseDecimalInput } from "@features/field-kit/fields/decimal";
import { RangeField } from "@features/field-kit/fields/range";
import { TextField } from "@features/field-kit/fields/text";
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
  onChange: (next: StateName) => void;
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
  return states.find((item) => item.name === active)?.props ?? {};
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
      />
      <output>{JSON.stringify(parsed)}</output>
    </>
  );
}`;

export function DecimalFieldPreview() {
  const [amount, setAmount] = useState("12,50");
  const [active, setActive] = useState<StateName>("Default");
  const parsed = parseDecimalInput(amount, {
    locale: "de-DE",
    maxFractionDigits: 2,
    allowNegative: false,
  });
  return (
    <DocsPreview
      mobileFirst
      registryItems={["field-decimal"]}
      title="Decimal draft with explicit EUR locale"
      code={decimalExample}
    >
      <StatePicker active={active} onChange={setActive} />
      <DecimalField
        {...stateProps(active)}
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
        description="Enter six sample digits only."
      />
      <output>{code.length} of 6 digits</output>
    </>
  );
}`;

export function CodeFieldPreview() {
  const [code, setCode] = useState("");
  const [active, setActive] = useState<StateName>("Default");
  return (
    <DocsPreview
      mobileFirst
      registryItems={["field-code"]}
      title="Six-digit local practice code"
      code={codeExample}
    >
      <StatePicker active={active} onChange={setActive} />
      <CodeField
        {...stateProps(active)}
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

export function RangeFieldPreview() {
  const [intensity, setIntensity] = useState(35);
  const [active, setActive] = useState<StateName>("Default");
  return (
    <DocsPreview
      mobileFirst
      registryItems={["field-range"]}
      title="Integer slider with five-point steps"
      code={rangeExample}
    >
      <StatePicker active={active} onChange={setActive} />
      <RangeField
        {...stateProps(active)}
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
