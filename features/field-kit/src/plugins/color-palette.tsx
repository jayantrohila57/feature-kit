"use client";

import type { FieldOption } from "../field.types";
import { RadioField, type RadioFieldProps } from "../fields/field-radio";
import { defineFieldPlugin, requiredIssue } from "./contract";

export type ColorPaletteOption = FieldOption & {
  /** Opaque six-digit sRGB hexadecimal color, used only for visual decoration. */
  color: `#${string}`;
};

export type ColorPaletteFieldProps = Omit<RadioFieldProps, "options" | "renderOptionDecoration"> & {
  options: readonly ColorPaletteOption[];
};

/** Select a named, application-defined color; never derive the value from the painted swatch. */
export function ColorPaletteField({
  options,
  appearance = "card",
  ...props
}: ColorPaletteFieldProps) {
  const colors = new Map<string, string>();
  for (const option of options) {
    if (!/^#[0-9a-f]{6}$/i.test(option.color) || colors.has(option.value)) {
      throw new TypeError("Palette options must have unique values and six-digit hex colors");
    }
    colors.set(option.value, option.color);
  }

  return (
    <RadioField
      {...props}
      options={options}
      appearance={appearance}
      renderOptionDecoration={(option) => (
        <span
          className="size-5 shrink-0 rounded-sm border border-border ring-1 ring-inset ring-foreground/10"
          style={{ backgroundColor: colors.get(option.value) }}
        />
      )}
    />
  );
}

export const colorPalettePlugin = defineFieldPlugin<string | null, ColorPaletteFieldProps>({
  id: "color-palette",
  Component: ColorPaletteField,
  empty: null,
  validate: (value, { required, options }) =>
    value === null
      ? required
        ? requiredIssue
        : undefined
      : options.some((option) => option.value === value && !option.disabled)
        ? undefined
        : { key: "field.color.invalid", fallback: "Choose an available color." },
});
