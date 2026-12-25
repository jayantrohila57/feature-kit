"use client";

import type { Ref } from "react";
import { FieldLabel } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { FieldBaseProps, FieldOption, FieldValueProps } from "../field.types";
import { FieldShell } from "../field-shell";

export type RadioFieldProps = FieldBaseProps &
  FieldValueProps<string | null> & {
    options: readonly FieldOption[];
    ref?: Ref<HTMLElement> | undefined;
  };

export function RadioField({
  options,
  value,
  defaultValue,
  onValueChange,
  ref,
  ...field
}: RadioFieldProps) {
  const firstEnabled = options.findIndex((option) => !option.disabled);
  return (
    <FieldShell {...field} group>
      {({ disabled, ...control }) => (
        <RadioGroup
          {...control}
          name={field.name}
          value={value}
          defaultValue={defaultValue}
          onValueChange={(next) => {
            if (typeof next === "string") onValueChange?.(next);
          }}
          onBlur={field.onBlur}
          disabled={disabled}
          readOnly={field.readOnly}
          required={field.required}
        >
          {options.map((option, index) => (
            <div className="flex items-start gap-2" key={option.value}>
              <RadioGroupItem
                ref={index === firstEnabled ? ref : undefined}
                id={`${control.id}-${index}`}
                value={option.value}
                disabled={option.disabled}
              />
              <FieldLabel htmlFor={`${control.id}-${index}`} className="flex flex-col gap-1">
                {option.label}
                {option.description ? (
                  <span className="text-muted-foreground">{option.description}</span>
                ) : null}
              </FieldLabel>
            </div>
          ))}
        </RadioGroup>
      )}
    </FieldShell>
  );
}
