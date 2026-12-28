"use client";
import { type FunctionComponent, type RefCallback, useCallback } from "react";
import { CheckboxField } from "../fields/field-checkbox";
import { CheckboxGroupField } from "../fields/field-checkbox-group";
import { CodeField } from "../fields/field-code";
import { DateRangeField } from "../fields/field-date-range";
import { DateTimeField } from "../fields/field-date-time";
import { DecimalField } from "../fields/field-decimal";
import { NumberField } from "../fields/field-number";
import { QuarterField } from "../fields/field-quarter";
import { RadioField } from "../fields/field-radio";
import { RangeField } from "../fields/field-range";
import {
  SearchableMultiSelectField,
  SearchableSelectField,
} from "../fields/field-searchable-select";
import { SelectField } from "../fields/field-select";
import { SwitchField } from "../fields/field-switch";
import { TextField } from "../fields/field-text";
import { TextareaField } from "../fields/field-textarea";
import { SegmentedField, ToggleGroupField } from "../fields/field-toggle-group";
import { colorPalettePlugin } from "../plugins/color-palette";
import { currencyPlugin } from "../plugins/currency";
import { passwordPlugin } from "../plugins/password";
import { slugPlugin } from "../plugins/slug";
import type {
  FieldConfigProps,
  FieldDescriptor,
  FieldDescriptorMap,
  FieldKind,
  FieldValueMap,
} from "./field-config.types";

type RenderProps<K extends FieldKind> = Omit<FieldDescriptorMap[K], "type"> & {
  value: FieldValueMap[K];
  onValueChange: (value: FieldValueMap[K]) => void;
  ref: RefCallback<HTMLElement>;
};

// Only the opt-in JSON renderer imports the complete set of controls.
const controls: { [K in FieldKind]: FunctionComponent<RenderProps<K>> } = {
  text: ({ inputType, ...props }) => (
    <TextField {...props} {...(inputType !== undefined ? { type: inputType } : {})} />
  ),
  password: passwordPlugin.Component,
  slug: slugPlugin.Component,
  currency: currencyPlugin.Component,
  "color-palette": colorPalettePlugin.Component,
  textarea: TextareaField,
  number: NumberField,
  checkbox: CheckboxField,
  switch: SwitchField,
  select: SelectField,
  radio: RadioField,
  "checkbox-group": CheckboxGroupField,
  "date-time": ({ inputType, ...props }) => (
    <DateTimeField {...props} {...(inputType !== undefined ? { type: inputType } : {})} />
  ),
  "date-range": DateRangeField,
  quarter: QuarterField,
  decimal: DecimalField,
  code: CodeField,
  range: RangeField,
  "searchable-select": SearchableSelectField,
  "searchable-multiple": SearchableMultiSelectField,
  segmented: SegmentedField,
  "toggle-group": ToggleGroupField,
};

export function FieldConfig<D extends FieldDescriptor>({
  field,
  value,
  onValueChange,
  error,
  disabled,
  readOnly,
  hidden,
  loading,
  onBlur,
  ref,
}: FieldConfigProps<D>) {
  const focusRef = useCallback(
    (element: HTMLElement | null) => {
      if (typeof ref === "function") return ref(element);
      if (ref) ref.current = element;
    },
    [ref],
  );
  const live = {
    error,
    disabled: disabled ?? field.disabled,
    readOnly: readOnly ?? field.readOnly,
    hidden: hidden ?? field.hidden,
    loading: loading ?? field.loading,
    onBlur,
    ref: focusRef,
  };

  const { type, ...props } = field;
  // Restore the descriptor/value correlation after indexing the heterogeneous map.
  const Control = controls[type] as unknown as FunctionComponent<
    typeof props & typeof live & { value: typeof value; onValueChange: typeof onValueChange }
  >;
  return <Control {...props} {...live} value={value} onValueChange={onValueChange} />;
}
