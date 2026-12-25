"use client";

import type { Ref } from "react";
import { FieldLabel } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useFieldKitLocalization } from "../field.localization";
import type { FieldBaseProps, FieldOption, FieldValueProps } from "../field.types";
import { FieldShell } from "../field-shell";

export type RadioFieldProps = FieldBaseProps &
  FieldValueProps<string | null> & {
    options: readonly FieldOption[];
    appearance?: "plain" | "card";
    ref?: Ref<HTMLElement> | undefined;
  };

export function RadioField({
  options,
  appearance = "plain",
  value,
  defaultValue,
  onValueChange,
  ref,
  ...field
}: RadioFieldProps) {
  const localized = useFieldKitLocalization({ locale: field.locale, dir: field.dir });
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
            <div
              className={
                appearance === "card"
                  ? "flex items-start gap-3 rounded-md border p-3 has-[[data-checked]]:border-primary has-[[data-checked]]:bg-primary/5"
                  : "flex items-start gap-2"
              }
              key={option.value}
            >
              <RadioGroupItem
                ref={index === firstEnabled ? ref : undefined}
                id={`${control.id}-${index}`}
                value={option.value}
                disabled={option.disabled}
              />
              <FieldLabel
                htmlFor={`${control.id}-${index}`}
                className="flex min-w-0 flex-1 flex-col gap-1"
              >
                {localized.text(option.label)}
                {option.description ? (
                  <span className="text-muted-foreground">
                    {localized.text(option.description)}
                  </span>
                ) : null}
              </FieldLabel>
            </div>
          ))}
        </RadioGroup>
      )}
    </FieldShell>
  );
}
