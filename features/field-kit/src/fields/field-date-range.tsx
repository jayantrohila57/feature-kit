"use client";

import { type Ref, useRef, useState } from "react";
import { FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useFieldKitLocalization } from "../field.localization";
import type { FieldBaseProps, FieldValueProps } from "../field.types";
import { FieldShell } from "../field-shell";

export type DateRangeValue = { start: string | null; end: string | null };

export type DateRangeFieldProps = FieldBaseProps &
  FieldValueProps<DateRangeValue> & {
    startLabel?: string;
    endLabel?: string;
    min?: string;
    max?: string;
    ref?: Ref<HTMLInputElement> | undefined;
  };

export function DateRangeField({
  value,
  defaultValue,
  onValueChange,
  startLabel,
  endLabel,
  min,
  max,
  ref,
  ...field
}: DateRangeFieldProps) {
  const localized = useFieldKitLocalization({ locale: field.locale, dir: field.dir });
  const [internal, setInternal] = useState<DateRangeValue>(
    () => defaultValue ?? { start: null, end: null },
  );
  const snapshot = useRef(internal);
  const current = value ?? internal;
  function change(key: keyof DateRangeValue, nextValue: string | null) {
    if (field.disabled || field.readOnly || field.loading) return;
    const previous = value ?? snapshot.current;
    if (previous[key] === nextValue) return;
    const next = { ...previous, [key]: nextValue };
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
          className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] gap-2"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) field.onBlur?.();
          }}
        >
          {(
            [
              { key: "start", label: startLabel ?? localized.message("field.dateRange.start") },
              { key: "end", label: endLabel ?? localized.message("field.dateRange.end") },
            ] as const
          ).map(({ key, label }) => {
            const inputId = `${id}-${key}`;
            return (
              <div key={key} className="min-w-0 space-y-1.5">
                <FieldLabel id={`${inputId}-label`} htmlFor={inputId}>
                  {label}
                </FieldLabel>
                <Input
                  id={inputId}
                  ref={key === "start" ? ref : undefined}
                  name={field.name === undefined ? undefined : `${field.name}.${key}`}
                  type="date"
                  lang={localized.locale}
                  min={min}
                  max={max}
                  value={current[key] ?? ""}
                  onChange={(event) => change(key, event.currentTarget.value || null)}
                  aria-invalid={invalid}
                  aria-labelledby={`${labelledBy} ${inputId}-label`}
                  aria-describedby={describedBy}
                  disabled={disabled}
                  required={field.required}
                  readOnly={field.readOnly}
                />
              </div>
            );
          })}
        </fieldset>
      )}
    </FieldShell>
  );
}
