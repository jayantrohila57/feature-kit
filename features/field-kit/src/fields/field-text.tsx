"use client";

import type { ComponentProps, Ref } from "react";
import { Input } from "@/components/ui/input";
import type { FieldBaseProps, FieldValueProps } from "../field.types";
import { FieldShell } from "../field-shell";

export type TextFieldProps = FieldBaseProps &
  FieldValueProps<string> & {
    type?: "text" | "email" | "password" | "search" | "tel" | "url";
    placeholder?: string;
    autoComplete?: string;
    maxLength?: number;
    inputMode?: ComponentProps<"input">["inputMode"];
    ref?: Ref<HTMLInputElement> | undefined;
  };

export function TextField({
  type = "text",
  value,
  defaultValue,
  onValueChange,
  placeholder,
  autoComplete,
  maxLength,
  inputMode,
  ref,
  ...field
}: TextFieldProps) {
  return (
    <FieldShell {...field}>
      {(control) => (
        <Input
          {...control}
          ref={ref}
          name={field.name}
          type={type}
          value={value}
          defaultValue={defaultValue}
          onChange={(event) => onValueChange?.(event.currentTarget.value)}
          onBlur={field.onBlur}
          required={field.required}
          readOnly={field.readOnly}
          placeholder={placeholder}
          autoComplete={autoComplete}
          maxLength={maxLength}
          inputMode={inputMode}
        />
      )}
    </FieldShell>
  );
}
