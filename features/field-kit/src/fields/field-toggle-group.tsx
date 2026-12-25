"use client";

import { type Ref, useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useFieldKitLocalization } from "../field.localization";
import type { FieldBaseProps, FieldOption, FieldValueProps } from "../field.types";
import { FieldShell } from "../field-shell";

type ToggleFieldBaseProps = FieldBaseProps & {
  options: readonly FieldOption[];
  orientation?: "horizontal" | "vertical";
  ref?: Ref<HTMLButtonElement> | undefined;
};

export type ToggleGroupFieldProps = ToggleFieldBaseProps & FieldValueProps<string[]>;
export type SegmentedFieldProps = ToggleFieldBaseProps & FieldValueProps<string | null>;

function ChoiceGroup({
  options,
  selection,
  change,
  multiple,
  orientation = "horizontal",
  ref,
  ...field
}: ToggleFieldBaseProps & {
  selection: string[];
  change: (next: string[]) => void;
  multiple: boolean;
}) {
  const localized = useFieldKitLocalization({ locale: field.locale, dir: field.dir });
  const focusIndex = options.findIndex((option) => !option.disabled);
  return (
    <FieldShell {...field} group>
      {({ disabled, "aria-required": required, ...control }) => {
        const inactive = disabled || Boolean(field.readOnly);
        const noteId = required ? `${control.id}-required` : undefined;
        return (
          <>
            <ToggleGroup
              {...control}
              multiple={multiple}
              orientation={orientation}
              variant="outline"
              spacing={0}
              className="max-w-full flex-wrap"
              value={selection}
              disabled={inactive}
              aria-describedby={
                [control["aria-describedby"], noteId].filter(Boolean).join(" ") || undefined
              }
              onValueChange={(next) => {
                if (!inactive) change(next);
              }}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) field.onBlur?.();
              }}
            >
              {options.map((option, index) => (
                <ToggleGroupItem
                  key={option.value}
                  ref={index === focusIndex ? ref : undefined}
                  type="button"
                  value={option.value}
                  disabled={inactive || option.disabled}
                  aria-describedby={
                    option.description ? `${control.id}-option-${index}` : undefined
                  }
                  className="min-h-8 whitespace-normal text-center"
                >
                  {localized.text(option.label)}
                  {option.description ? (
                    <span id={`${control.id}-option-${index}`} className="sr-only">
                      {localized.text(option.description)}
                    </span>
                  ) : null}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            {noteId ? (
              <span id={noteId} className="sr-only">
                {localized.message("field.group.required")}
              </span>
            ) : null}
            {field.name && !disabled
              ? selection.map((item) => (
                  <input key={item} type="hidden" name={field.name} value={item} />
                ))
              : null}
          </>
        );
      }}
    </FieldShell>
  );
}

export function SegmentedField({
  value,
  defaultValue,
  onValueChange,
  ...props
}: SegmentedFieldProps) {
  const [internal, setInternal] = useState<string | null>(defaultValue ?? null);
  const selected = value !== undefined ? value : internal;
  return (
    <ChoiceGroup
      {...props}
      multiple={false}
      selection={selected === null ? [] : [selected]}
      change={(next) => {
        const choice = next[0] ?? null;
        if (value === undefined) setInternal(choice);
        onValueChange?.(choice);
      }}
    />
  );
}

export function ToggleGroupField({
  value,
  defaultValue,
  onValueChange,
  ...props
}: ToggleGroupFieldProps) {
  const [internal, setInternal] = useState<string[]>(defaultValue ?? []);
  return (
    <ChoiceGroup
      {...props}
      multiple
      selection={value ?? internal}
      change={(next) => {
        if (value === undefined) setInternal(next);
        onValueChange?.(next);
      }}
    />
  );
}
