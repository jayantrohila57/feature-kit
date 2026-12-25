"use client";

import type { Ref } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { FieldBaseProps, FieldOption, FieldValueProps } from "../field.types";
import { FieldShell } from "../field-shell";

export type SelectFieldProps = FieldBaseProps &
  FieldValueProps<string | null> & {
    options: readonly FieldOption[];
    placeholder?: string;
    emptyMessage?: string;
    optionsError?: string;
    ref?: Ref<HTMLButtonElement> | undefined;
  };

export function SelectField({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = "Select…",
  emptyMessage = "No options available.",
  optionsError,
  ref,
  ...field
}: SelectFieldProps) {
  return (
    <FieldShell {...field} error={field.error || optionsError}>
      {(control) => (
        <Select<string>
          name={field.name}
          items={options}
          value={value}
          defaultValue={defaultValue}
          disabled={control.disabled}
          readOnly={field.readOnly}
          required={field.required}
          onValueChange={(next) => onValueChange?.(next)}
        >
          <SelectTrigger {...control} ref={ref} className="w-full" onBlur={field.onBlur}>
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {options.length === 0 ? (
              <p role="status" className="p-2 text-xs text-muted-foreground">
                {optionsError || emptyMessage}
              </p>
            ) : null}
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
                {option.description ? (
                  <span className="flex flex-col">
                    <span>{option.label}</span>
                    <span className="text-muted-foreground">{option.description}</span>
                  </span>
                ) : (
                  option.label
                )}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </FieldShell>
  );
}
