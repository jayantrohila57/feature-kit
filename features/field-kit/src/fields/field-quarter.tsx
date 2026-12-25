"use client";

import { type Ref, useRef, useState } from "react";
import { FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { FieldBaseProps, FieldValueProps } from "../field.types";
import { FieldShell } from "../field-shell";

export type Quarter = 1 | 2 | 3 | 4;
export type QuarterValue = { year: number | null; quarter: Quarter | null };

export type QuarterFieldProps = FieldBaseProps &
  FieldValueProps<QuarterValue> & {
    minYear?: number;
    maxYear?: number;
    ref?: Ref<HTMLInputElement> | undefined;
  };

const quarters = [
  { value: 1, label: "Q1 · Jan–Mar" },
  { value: 2, label: "Q2 · Apr–Jun" },
  { value: 3, label: "Q3 · Jul–Sep" },
  { value: 4, label: "Q4 · Oct–Dec" },
] as const;

export function QuarterField({
  value,
  defaultValue,
  onValueChange,
  minYear = 1,
  maxYear = 9999,
  ref,
  ...field
}: QuarterFieldProps) {
  const [internal, setInternal] = useState<QuarterValue>(
    () => defaultValue ?? { year: null, quarter: null },
  );
  const snapshot = useRef(internal);
  const current = value ?? internal;
  function change(patch: Partial<QuarterValue>) {
    if (field.disabled || field.readOnly || field.loading) return;
    const previous = value ?? snapshot.current;
    const next = { ...previous, ...patch };
    if (next.year === previous.year && next.quarter === previous.quarter) return;
    if (value === undefined) {
      snapshot.current = next;
      setInternal(next);
    }
    onValueChange?.(next);
  }

  return (
    <FieldShell {...field} group>
      {({
        id,
        disabled,
        "aria-invalid": invalid,
        "aria-labelledby": labelledBy,
        "aria-describedby": describedBy,
      }) => (
        <fieldset
          id={id}
          aria-labelledby={labelledBy}
          aria-describedby={describedBy}
          disabled={disabled}
          className="min-w-0 space-y-3"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) field.onBlur?.();
          }}
        >
          <div className="space-y-1.5">
            <FieldLabel id={`${id}-year-label`} htmlFor={`${id}-year`}>
              Year
            </FieldLabel>
            <Input
              id={`${id}-year`}
              ref={ref}
              name={field.name === undefined ? undefined : `${field.name}.year`}
              type="number"
              min={minYear}
              max={maxYear}
              step={1}
              value={current.year ?? ""}
              onChange={(event) => {
                const numeric = event.currentTarget.valueAsNumber;
                change({ year: Number.isFinite(numeric) ? numeric : null });
              }}
              aria-invalid={invalid}
              aria-labelledby={`${labelledBy} ${id}-year-label`}
              aria-describedby={describedBy}
              disabled={disabled}
              required={field.required}
              readOnly={field.readOnly}
            />
          </div>
          <div className="space-y-1.5">
            <div id={`${id}-quarter-label`} className="text-xs font-medium">
              Quarter
            </div>
            <RadioGroup
              name={field.name === undefined ? undefined : `${field.name}.quarter`}
              value={current.quarter === null ? null : String(current.quarter)}
              onValueChange={(next) => {
                if (next === "1" || next === "2" || next === "3" || next === "4") {
                  change({ quarter: Number(next) as Quarter });
                }
              }}
              aria-invalid={invalid}
              aria-labelledby={`${labelledBy} ${id}-quarter-label`}
              aria-describedby={describedBy}
              disabled={disabled}
              readOnly={field.readOnly}
              required={field.required}
              className="grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-2"
            >
              {quarters.map(({ value: quarter, label }) => {
                const optionId = `${id}-quarter-${quarter}`;
                return (
                  <div key={quarter} className="flex items-center gap-2">
                    <RadioGroupItem id={optionId} value={String(quarter)} />
                    <FieldLabel htmlFor={optionId}>{label}</FieldLabel>
                  </div>
                );
              })}
            </RadioGroup>
          </div>
        </fieldset>
      )}
    </FieldShell>
  );
}
