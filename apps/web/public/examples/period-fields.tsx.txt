"use client";

import type { FieldBaseProps } from "@features/field-kit";
import { DateRangeField, type DateRangeValue } from "@features/field-kit/fields/date-range";
import { DateTimeField } from "@features/field-kit/fields/date-time";
import { QuarterField, type QuarterValue } from "@features/field-kit/fields/quarter";
import { Button } from "@packages/ui/components/button";
import { cn } from "@packages/ui/lib/utils";
import { useState } from "react";
import { DocsPreview } from "./preview.panel";

const states = [
  { key: "default", label: "Default", props: {}, code: "" },
  { key: "disabled", label: "Disabled", props: { disabled: true }, code: " disabled" },
  { key: "readOnly", label: "Read only", props: { readOnly: true }, code: " readOnly" },
  { key: "loading", label: "Loading", props: { loading: true }, code: " loading" },
  {
    key: "error",
    label: "Error",
    props: { error: "Review the chosen period." },
    code: ' error="Review the chosen period."',
  },
  { key: "required", label: "Required", props: { required: true }, code: " required" },
] as const satisfies readonly {
  key: string;
  label: string;
  props: Partial<FieldBaseProps>;
  code: string;
}[];

const example = {
  month: {
    title: "Choose a month",
    code: 'const [month, setMonth] = useState<string | null>("2026-06");\n\n<DateTimeField label="Reporting month" type="month" value={month} onValueChange={setMonth} />',
  },
  "date-range": {
    title: "Choose a calendar interval",
    code: 'const [range, setRange] = useState<DateRangeValue>({ start: "2026-06-01", end: "2026-06-30" });\n\n<DateRangeField label="Date range" value={range} onValueChange={setRange} />',
  },
  quarter: {
    title: "Choose a calendar quarter",
    code: 'const [period, setPeriod] = useState<QuarterValue>({ year: 2026, quarter: 2 });\n\n<QuarterField label="Reporting quarter" value={period} onValueChange={setPeriod} />',
  },
};

export function PeriodFieldPreview({ kind }: { kind: keyof typeof example }) {
  const [state, setState] = useState<(typeof states)[number]["key"]>("default");
  const selected = states.find((option) => option.key === state) ?? states[0];
  const [month, setMonth] = useState<string | null>("2026-06");
  const [range, setRange] = useState<DateRangeValue>({
    start: "2026-06-01",
    end: "2026-06-30",
  });
  const [period, setPeriod] = useState<QuarterValue>({ year: 2026, quarter: 2 });
  const entry = example[kind];
  return (
    <DocsPreview
      mobileFirst
      registryItems={[kind === "month" ? "field-date-time" : `field-${kind}`]}
      title={entry.title}
      code={entry.code.replace(/\s*\/>$/, `${selected.code} />`)}
    >
      <fieldset className="mb-4 grid grid-cols-2 gap-px border border-border bg-border @lg/preview:grid-cols-3">
        <legend className="sr-only">Period field state</legend>
        {states.map((option) => (
          <Button
            key={option.key}
            type="button"
            variant="ghost"
            className={cn(
              "min-w-0 rounded-none bg-background",
              state === option.key && "bg-primary/10 text-link",
            )}
            aria-pressed={state === option.key}
            onClick={() => setState(option.key)}
          >
            {option.label}
          </Button>
        ))}
      </fieldset>
      {kind === "month" ? (
        <DateTimeField
          {...selected.props}
          label="Reporting month"
          type="month"
          value={month}
          onValueChange={setMonth}
        />
      ) : kind === "date-range" ? (
        <DateRangeField
          {...selected.props}
          label="Date range"
          value={range}
          onValueChange={setRange}
        />
      ) : (
        <QuarterField
          {...selected.props}
          label="Reporting quarter"
          value={period}
          onValueChange={setPeriod}
        />
      )}
      <output
        className="mt-3 block whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
        aria-live="polite"
      >
        {JSON.stringify(kind === "month" ? month : kind === "date-range" ? range : period, null, 2)}
      </output>
    </DocsPreview>
  );
}
