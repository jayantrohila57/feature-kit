import type { ReactNode, Ref } from "react";
import type { FieldBaseProps, FieldOption, FieldValueProps } from "../field.types";
import type { DateRangeValue } from "../fields/field-date-range";
import type { QuarterValue } from "../fields/field-quarter";
import type { SearchableOption } from "../fields/field-searchable-select";
import type { ColorPaletteFieldProps } from "../plugins/color-palette";
import type { CurrencyFieldProps } from "../plugins/currency";
import type { PasswordFieldProps } from "../plugins/password";
import type { SlugFieldProps } from "../plugins/slug";

type PluginProps = {
  password: PasswordFieldProps;
  slug: SlugFieldProps;
  currency: CurrencyFieldProps;
  "color-palette": ColorPaletteFieldProps;
};
type PluginDescriptors = {
  [K in keyof PluginProps]: Omit<
    PluginProps[K],
    keyof FieldBaseProps | keyof FieldValueProps<unknown> | "ref"
  >;
};

export type FieldDescriptorBase = {
  name: string;
  label: string;
  locale?: string;
  dir?: "ltr" | "rtl";
  id?: string;
  description?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  loading?: boolean;
  hidden?: boolean;
  hideLabel?: boolean;
  className?: string;
};
type NativeTextType = "text" | "email" | "password" | "search" | "tel" | "url";
type NativeDateType = "date" | "month" | "time" | "datetime-local";
type NativeInputMode = "none" | "text" | "decimal" | "numeric" | "tel" | "search" | "email" | "url";
type Choice = { options: readonly FieldOption[] };
type ToggleChoice = Choice & { orientation?: "horizontal" | "vertical" };
type ChoiceCard = Choice & { appearance?: "plain" | "card" };
type SearchChoice = {
  options: readonly SearchableOption[];
  placeholder?: string;
  emptyMessage?: string;
  noResultsMessage?: string;
  optionsError?: string;
  clearable?: boolean;
  allowCreate?: boolean;
  filterLocally?: boolean;
};
type SpecificFields = PluginDescriptors & {
  text: {
    inputType?: NativeTextType;
    placeholder?: string;
    autoComplete?: string;
    maxLength?: number;
    inputMode?: NativeInputMode;
  };
  textarea: { placeholder?: string; maxLength?: number; rows?: number };
  number: { placeholder?: string; min?: number; max?: number; step?: number | "any" };
  checkbox: object;
  switch: object;
  select: Choice & { placeholder?: string; emptyMessage?: string; optionsError?: string };
  radio: ChoiceCard;
  "checkbox-group": ChoiceCard;
  "date-time": { inputType?: NativeDateType; min?: string; max?: string; step?: number | "any" };
  "date-range": { startLabel?: string; endLabel?: string; min?: string; max?: string };
  quarter: { minYear?: number; maxYear?: number };
  decimal: { locale?: string; currency?: string; placeholder?: string };
  code: { length?: number; autoComplete?: "off" | "one-time-code"; placeholder?: string };
  range: { min?: number; max?: number; step?: number };
  "searchable-select": SearchChoice;
  "searchable-multiple": SearchChoice;
  segmented: ToggleChoice;
  "toggle-group": ToggleChoice;
};
export type FieldKind = keyof SpecificFields;
export type FieldDescriptorMap = {
  [K in FieldKind]: (K extends "range"
    ? Omit<FieldDescriptorBase, "required">
    : FieldDescriptorBase) & { type: K } & SpecificFields[K];
};
export type FieldDescriptor = FieldDescriptorMap[FieldKind];
export type FieldValueMap = {
  [K in keyof PluginProps]: Exclude<PluginProps[K]["value"], undefined>;
} & {
  text: string;
  textarea: string;
  number: number | null;
  checkbox: boolean;
  switch: boolean;
  select: string | null;
  radio: string | null;
  "checkbox-group": string[];
  "date-time": string | null;
  "date-range": DateRangeValue;
  quarter: QuarterValue;
  decimal: string;
  code: string;
  range: number;
  "searchable-select": string | null;
  "searchable-multiple": string[];
  segmented: string | null;
  "toggle-group": string[];
};
type SingleChoice = "select" | "radio" | "segmented" | "searchable-select" | "color-palette";
type MultipleChoice = "checkbox-group" | "toggle-group" | "searchable-multiple";
type OptionId<D> = D extends { options: readonly (infer O)[] }
  ? O extends { value: infer V extends string }
    ? V
    : never
  : never;
type ChoiceValue<D> = D extends { allowCreate?: infer A }
  ? true extends A
    ? string
    : OptionId<D>
  : OptionId<D>;
export type FieldValueOf<D extends FieldDescriptor> = D extends { type: infer K extends FieldKind }
  ? K extends SingleChoice
    ? ChoiceValue<D> | null
    : K extends MultipleChoice
      ? ChoiceValue<D>[]
      : FieldValueMap[K]
  : never;
type RestrictedChoice<K extends SingleChoice | MultipleChoice, V extends string> = Omit<
  FieldDescriptorMap[K],
  "options" | "allowCreate"
> & { options: readonly (FieldDescriptorMap[K]["options"][number] & { value: V })[] } & (K extends
    | "searchable-select"
    | "searchable-multiple"
    ? { allowCreate?: false }
    : object);
type DescriptorMatching<K extends FieldKind, T> = [T] extends [FieldValueMap[K]]
  ? [FieldValueMap[K]] extends [T]
    ? FieldDescriptorMap[K]
    : K extends SingleChoice
      ? null extends T
        ? RestrictedChoice<K, Extract<T, string>>
        : never
      : K extends MultipleChoice
        ? T extends (infer O extends string)[]
          ? RestrictedChoice<K, O>
          : never
        : never
  : never;
export type FieldDescriptorFor<T> = { [K in FieldKind]: DescriptorMatching<K, T> }[FieldKind];
export type FieldConfigRuntimeProps = {
  disabled?: boolean | undefined;
  readOnly?: boolean | undefined;
  loading?: boolean | undefined;
  hidden?: boolean | undefined;
  error?: ReactNode;
  onBlur?: (() => void) | undefined;
  ref?: Ref<HTMLElement> | undefined;
};
export type FieldConfigProps<D extends FieldDescriptor> = FieldConfigRuntimeProps & {
  field: D;
  value: NoInfer<FieldValueOf<D>>;
  onValueChange: (value: NoInfer<FieldValueOf<D>>) => void;
};
