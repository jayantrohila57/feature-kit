"use client";

import { useState } from "react";
import { useFieldKitLocalization } from "../field.localization";
import {
  DecimalField,
  type DecimalFieldProps,
  type DecimalParseOptions,
  type DecimalParseResult,
  parseDecimalInput,
} from "../fields/field-decimal";
import { defineFieldPlugin, requiredIssue } from "./contract";

export type CurrencyDisplayOptions = DecimalParseOptions & {
  /** ISO-style three-letter currency code; caller owns the allowed currency set. */
  currency: string;
};

export type CurrencyDisplayResult =
  | Exclude<DecimalParseResult, { status: "valid" }>
  | { status: "valid"; decimal: string; formatted: string };

/**
 * Format a valid decimal without rounding or converting its magnitude to Number.
 * Use Intl only to position the currency, sign, group separators and decimal part;
 * localize each fractional digit individually to avoid precision loss.
 */
export function formatCurrencyDraft(
  draft: string,
  { currency, locale = "en-US", maxFractionDigits, allowNegative }: CurrencyDisplayOptions,
): CurrencyDisplayResult {
  const parsed = parseDecimalInput(draft, {
    locale,
    ...(maxFractionDigits !== undefined ? { maxFractionDigits } : {}),
    ...(allowNegative !== undefined ? { allowNegative } : {}),
  });
  if (parsed.status !== "valid") return parsed;

  const negative = parsed.decimal.startsWith("-");
  const [whole = "0", fraction = ""] = parsed.decimal.replace(/^-/, "").split(".");
  const currencyFormatter = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    currencyDisplay: "code",
  });
  const digits = Math.max(
    fraction.length,
    currencyFormatter.resolvedOptions().minimumFractionDigits ?? 0,
  );
  const formatter = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    currencyDisplay: "code",
    minimumFractionDigits: digits ? 1 : 0,
    maximumFractionDigits: digits ? 1 : 0,
  });
  const localDigit = new Intl.NumberFormat(locale, { useGrouping: false });
  const localizedFraction = [...fraction.padEnd(digits, "0")]
    .map((digit) => localDigit.format(Number(digit)))
    .join("");
  // The only Number magnitude is signed zero, which preserves a negative
  // sign for amounts between -1 and 0 when the whole part is zero.
  const integer = negative && whole === "0" ? -0 : BigInt(`${negative ? "-" : ""}${whole}`);
  const formatted = formatter
    .formatToParts(integer)
    .map((part) => (part.type === "fraction" ? localizedFraction : part.value))
    .join("");

  return { ...parsed, formatted };
}

export type CurrencyFieldProps = Omit<DecimalFieldProps, "currency"> & {
  currency: string;
  maxFractionDigits?: number;
  allowNegative?: boolean;
  formattedLabel?: string;
};

/** Editable decimal string plus a separate, read-only exact monetary display. */
export function CurrencyField({
  value,
  defaultValue,
  onValueChange,
  currency,
  maxFractionDigits,
  allowNegative,
  formattedLabel,
  label,
  description,
  ...props
}: CurrencyFieldProps) {
  const [internal, setInternal] = useState(defaultValue ?? "");
  const draft = value ?? internal;
  const localized = useFieldKitLocalization({ locale: props.locale, dir: props.dir });
  const result = formatCurrencyDraft(draft, {
    currency,
    locale: localized.locale ?? "en-US",
    ...(maxFractionDigits !== undefined ? { maxFractionDigits } : {}),
    ...(allowNegative !== undefined ? { allowNegative } : {}),
  });

  return (
    <DecimalField
      {...props}
      currency={currency}
      label={localized.text(label)}
      value={draft}
      onValueChange={(next) => {
        if (value === undefined) setInternal(next);
        onValueChange?.(next);
      }}
      description={
        description || (!props.loading && result.status === "valid") ? (
          <>
            {localized.text(description)}
            {!props.loading && result.status === "valid" ? (
              <span className="mt-1 flex flex-wrap gap-1">
                {localized.text(formattedLabel ?? "Formatted amount")}:
                <bdi className="font-medium tabular-nums text-foreground">{result.formatted}</bdi>
              </span>
            ) : null}
          </>
        ) : undefined
      }
    />
  );
}

export const currencyPlugin = defineFieldPlugin<string, CurrencyFieldProps>({
  id: "currency",
  Component: CurrencyField,
  empty: "",
  validate: (value, { required, ...options }) =>
    !value
      ? required
        ? requiredIssue
        : undefined
      : formatCurrencyDraft(value, { ...options, locale: options.locale ?? "en-US" }).status ===
          "valid"
        ? undefined
        : { key: "field.currency.invalid", fallback: "Enter a valid amount." },
});
