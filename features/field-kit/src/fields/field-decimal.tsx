"use client";

import type { Ref } from "react";
import { Input } from "@/components/ui/input";
import { useFieldKitLocalization } from "../field.localization";
import type { FieldBaseProps, FieldValueProps } from "../field.types";
import { FieldShell } from "../field-shell";

export type DecimalParseOptions = {
  locale?: string;
  maxFractionDigits?: number;
  allowNegative?: boolean;
};

export type DecimalParseResult =
  | { status: "empty" }
  | { status: "incomplete" }
  | { status: "invalid"; reason: "syntax" | "negative" | "fraction" }
  | { status: "valid"; decimal: string };

/** Locale determines the decimal separator, while editable digits remain ASCII. */
export function getDecimalSeparator(locale = "en-US"): string {
  return (
    new Intl.NumberFormat(locale, { numberingSystem: "latn" })
      .formatToParts(1.1)
      .find((part) => part.type === "decimal")?.value ?? "."
  );
}

/** Parse a complete draft without rounding or converting it to a JavaScript number. */
export function parseDecimalInput(
  draft: string,
  { locale = "en-US", maxFractionDigits, allowNegative = true }: DecimalParseOptions = {},
): DecimalParseResult {
  if (
    maxFractionDigits !== undefined &&
    (!Number.isSafeInteger(maxFractionDigits) || maxFractionDigits < 0)
  ) {
    throw new RangeError("maxFractionDigits must be a non-negative safe integer");
  }

  const text = draft.trim();
  if (text.length === 0) return { status: "empty" };
  const negative = text.startsWith("-");
  if (negative && !allowNegative) return { status: "invalid", reason: "negative" };
  const magnitude = negative ? text.slice(1) : text;
  const separator = getDecimalSeparator(locale);
  const parts = magnitude.split(separator);
  const whole = parts[0] ?? "";
  const fraction = parts[1];
  if (
    parts.length > 2 ||
    !/^[0-9]*$/.test(whole) ||
    (fraction !== undefined && !/^[0-9]*$/.test(fraction))
  ) {
    return { status: "invalid", reason: "syntax" };
  }
  if (fraction !== undefined && maxFractionDigits === 0) {
    return { status: "invalid", reason: "fraction" };
  }
  if (magnitude === "" || fraction === "") return { status: "incomplete" };
  if (
    fraction !== undefined &&
    maxFractionDigits !== undefined &&
    fraction.length > maxFractionDigits
  ) {
    return { status: "invalid", reason: "fraction" };
  }

  const integer = whole.replace(/^0+(?=[0-9])/, "") || "0";
  const isZero = !/[1-9]/.test(integer + (fraction ?? ""));
  const sign = negative && !isZero ? "-" : "";
  return {
    status: "valid",
    decimal: `${sign}${integer}${fraction === undefined ? "" : `.${fraction}`}`,
  };
}

export type DecimalFieldProps = FieldBaseProps &
  FieldValueProps<string> & {
    /** Locale for the visible decimal separator. Defaults to en-US, not browser locale. */
    locale?: string;
    /** Explicit currency code in the label. This does not convert or round the draft. */
    currency?: string;
    placeholder?: string;
    ref?: Ref<HTMLInputElement> | undefined;
  };

export function DecimalField({
  locale,
  currency,
  placeholder,
  value,
  defaultValue,
  onValueChange,
  ref,
  label,
  ...field
}: DecimalFieldProps) {
  const localized = useFieldKitLocalization({ locale, dir: field.dir });
  const separator = getDecimalSeparator(localized.locale ?? "en-US");
  return (
    <FieldShell
      {...field}
      locale={localized.locale}
      label={
        currency ? (
          <>
            {label} ({currency})
          </>
        ) : (
          label
        )
      }
    >
      {(control) => (
        <Input
          {...control}
          ref={ref}
          name={field.name}
          type="text"
          inputMode="decimal"
          dir="ltr"
          placeholder={placeholder ?? `0${separator}00`}
          value={value}
          defaultValue={defaultValue}
          onChange={(event) => onValueChange?.(event.currentTarget.value)}
          onBlur={field.onBlur}
          required={field.required}
          readOnly={field.readOnly}
          autoComplete="off"
        />
      )}
    </FieldShell>
  );
}
