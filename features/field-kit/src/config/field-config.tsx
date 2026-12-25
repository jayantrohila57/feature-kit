"use client";
import { useCallback } from "react";
import { CheckboxField } from "../fields/field-checkbox";
import { CheckboxGroupField } from "../fields/field-checkbox-group";
import { CodeField } from "../fields/field-code";
import { ColorPaletteField } from "../fields/field-color-palette";
import { CurrencyField } from "../fields/field-currency";
import { DateRangeField } from "../fields/field-date-range";
import { DateTimeField } from "../fields/field-date-time";
import { DecimalField } from "../fields/field-decimal";
import { NumberField } from "../fields/field-number";
import { PasswordField } from "../fields/field-password";
import { QuarterField } from "../fields/field-quarter";
import { RadioField } from "../fields/field-radio";
import { RangeField } from "../fields/field-range";
import {
  SearchableMultiSelectField,
  SearchableSelectField,
} from "../fields/field-searchable-select";
import { SelectField } from "../fields/field-select";
import { SlugField } from "../fields/field-slug";
import { SwitchField } from "../fields/field-switch";
import { TextField } from "../fields/field-text";
import { TextareaField } from "../fields/field-textarea";
import { SegmentedField, ToggleGroupField } from "../fields/field-toggle-group";
import type {
  FieldConfigProps,
  FieldDescriptor,
  FieldDescriptorMap,
  FieldKind,
  FieldValueMap,
} from "./field-config.types";

type Dispatch = {
  [K in FieldKind]: {
    type: K;
    field: FieldDescriptorMap[K];
    value: FieldValueMap[K];
    onValueChange: (value: FieldValueMap[K]) => void;
  };
}[FieldKind];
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
  // The public signature correlates descriptor, value and handler. Restore that
  // correlation at this single dispatch boundary so each existing control retains its own contract.
  const dispatch = { type: field.type, field, value, onValueChange } as unknown as Dispatch;
  switch (dispatch.type) {
    case "text": {
      const { type: _, inputType, ...props } = dispatch.field;
      return (
        <TextField
          {...props}
          {...(inputType !== undefined ? { type: inputType } : {})}
          {...live}
          value={dispatch.value}
          onValueChange={dispatch.onValueChange}
        />
      );
    }
    case "password": {
      const { type: _, ...props } = dispatch.field;
      return (
        <PasswordField
          {...props}
          {...live}
          value={dispatch.value}
          onValueChange={dispatch.onValueChange}
        />
      );
    }
    case "slug": {
      const { type: _, ...props } = dispatch.field;
      return (
        <SlugField
          {...props}
          {...live}
          value={dispatch.value}
          onValueChange={dispatch.onValueChange}
        />
      );
    }
    case "currency": {
      const { type: _, ...props } = dispatch.field;
      return (
        <CurrencyField
          {...props}
          {...live}
          value={dispatch.value}
          onValueChange={dispatch.onValueChange}
        />
      );
    }
    case "color-palette": {
      const { type: _, ...props } = dispatch.field;
      return (
        <ColorPaletteField
          {...props}
          {...live}
          value={dispatch.value}
          onValueChange={dispatch.onValueChange}
        />
      );
    }
    case "textarea": {
      const { type: _, ...props } = dispatch.field;
      return (
        <TextareaField
          {...props}
          {...live}
          value={dispatch.value}
          onValueChange={dispatch.onValueChange}
        />
      );
    }
    case "number": {
      const { type: _, ...props } = dispatch.field;
      return (
        <NumberField
          {...props}
          {...live}
          value={dispatch.value}
          onValueChange={dispatch.onValueChange}
        />
      );
    }
    case "checkbox": {
      const { type: _, ...props } = dispatch.field;
      return (
        <CheckboxField
          {...props}
          {...live}
          value={dispatch.value}
          onValueChange={dispatch.onValueChange}
        />
      );
    }
    case "switch": {
      const { type: _, ...props } = dispatch.field;
      return (
        <SwitchField
          {...props}
          {...live}
          value={dispatch.value}
          onValueChange={dispatch.onValueChange}
        />
      );
    }
    case "select": {
      const { type: _, ...props } = dispatch.field;
      return (
        <SelectField
          {...props}
          {...live}
          value={dispatch.value}
          onValueChange={dispatch.onValueChange}
        />
      );
    }
    case "radio": {
      const { type: _, ...props } = dispatch.field;
      return (
        <RadioField
          {...props}
          {...live}
          value={dispatch.value}
          onValueChange={dispatch.onValueChange}
        />
      );
    }
    case "checkbox-group": {
      const { type: _, ...props } = dispatch.field;
      return (
        <CheckboxGroupField
          {...props}
          {...live}
          value={dispatch.value}
          onValueChange={dispatch.onValueChange}
        />
      );
    }
    case "date-time": {
      const { type: _, inputType, ...props } = dispatch.field;
      return (
        <DateTimeField
          {...props}
          {...(inputType !== undefined ? { type: inputType } : {})}
          {...live}
          value={dispatch.value}
          onValueChange={dispatch.onValueChange}
        />
      );
    }
    case "date-range": {
      const { type: _, ...props } = dispatch.field;
      return (
        <DateRangeField
          {...props}
          {...live}
          value={dispatch.value}
          onValueChange={dispatch.onValueChange}
        />
      );
    }
    case "quarter": {
      const { type: _, ...props } = dispatch.field;
      return (
        <QuarterField
          {...props}
          {...live}
          value={dispatch.value}
          onValueChange={dispatch.onValueChange}
        />
      );
    }
    case "decimal": {
      const { type: _, ...props } = dispatch.field;
      return (
        <DecimalField
          {...props}
          {...live}
          value={dispatch.value}
          onValueChange={dispatch.onValueChange}
        />
      );
    }
    case "code": {
      const { type: _, ...props } = dispatch.field;
      return (
        <CodeField
          {...props}
          {...live}
          value={dispatch.value}
          onValueChange={dispatch.onValueChange}
        />
      );
    }
    case "range": {
      const { type: _, ...props } = dispatch.field;
      return (
        <RangeField
          {...props}
          {...live}
          value={dispatch.value}
          onValueChange={dispatch.onValueChange}
        />
      );
    }
    case "searchable-select": {
      const { type: _, ...props } = dispatch.field;
      return (
        <SearchableSelectField
          {...props}
          {...live}
          value={dispatch.value}
          onValueChange={dispatch.onValueChange}
        />
      );
    }
    case "searchable-multiple": {
      const { type: _, ...props } = dispatch.field;
      return (
        <SearchableMultiSelectField
          {...props}
          {...live}
          value={dispatch.value}
          onValueChange={dispatch.onValueChange}
        />
      );
    }
    case "segmented": {
      const { type: _, ...props } = dispatch.field;
      return (
        <SegmentedField
          {...props}
          {...live}
          value={dispatch.value}
          onValueChange={dispatch.onValueChange}
        />
      );
    }
    case "toggle-group": {
      const { type: _, ...props } = dispatch.field;
      return (
        <ToggleGroupField
          {...props}
          {...live}
          value={dispatch.value}
          onValueChange={dispatch.onValueChange}
        />
      );
    }
  }
}
