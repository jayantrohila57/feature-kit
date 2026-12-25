import type { FieldDescriptor, FieldKind } from "./field-config.types";

type Check = (v: unknown) => boolean;
type Checks = Record<string, Check>;
const string: Check = (v) => typeof v === "string";
const nonEmpty: Check = (v) => typeof v === "string" && v.trim().length > 0;
const boolean: Check = (v) => typeof v === "boolean";
const number: Check = (v) => typeof v === "number" && Number.isFinite(v);
const integer: Check = (v) => typeof v === "number" && Number.isSafeInteger(v);
const positiveInteger: Check = (v) => integer(v) && Number(v) > 0;
const nonnegativeInteger: Check = (v) => integer(v) && Number(v) >= 0;
const oneOf =
  (...vals: readonly unknown[]): Check =>
  (v) =>
    vals.includes(v);
const step: Check = (v) => v === "any" || (number(v) && Number(v) > 0);
function isPlainObject(v: unknown): v is Record<string, unknown> {
  return (
    v !== null &&
    typeof v === "object" &&
    (Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null)
  );
}
function records(value: unknown, checks: Checks, required: readonly string[]) {
  return (
    isPlainObject(value) &&
    required.every((key) => Object.hasOwn(value, key)) &&
    Object.entries(value).every(
      ([key, entry]) => Object.hasOwn(checks, key) && checks[key]?.(entry),
    )
  );
}
const choiceChecks = { value: nonEmpty, label: nonEmpty, description: string, disabled: boolean };
const richChoiceChecks = {
  ...choiceChecks,
  group: string,
  keywords: (value: unknown) => Array.isArray(value) && value.every(string),
};
function choices(rich = false, palette = false): Check {
  return (value) => {
    if (!Array.isArray(value)) return false;
    const seen = new Set<string>();
    return value.every((item: unknown) => {
      const checks = palette
        ? {
            ...choiceChecks,
            color: (v: unknown) => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v),
          }
        : rich
          ? richChoiceChecks
          : choiceChecks;
      if (!records(item, checks, palette ? ["value", "label", "color"] : ["value", "label"]))
        return false;
      const id = (item as { value: string }).value;
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  };
}
const isLocale: Check = (value) => {
  if (typeof value !== "string" || !value.trim()) return false;
  try {
    return Intl.getCanonicalLocales(value).length === 1;
  } catch {
    return false;
  }
};
const common = {
  locale: isLocale,
  dir: oneOf("ltr", "rtl"),
  name: nonEmpty,
  label: nonEmpty,
  id: nonEmpty,
  description: string,
  required: boolean,
  disabled: boolean,
  readOnly: boolean,
  loading: boolean,
  hidden: boolean,
  hideLabel: boolean,
  className: string,
};
const searchable = {
  options: choices(true),
  placeholder: string,
  emptyMessage: string,
  noResultsMessage: string,
  optionsError: string,
  clearable: boolean,
  allowCreate: boolean,
  filterLocally: boolean,
};
const cards = { options: choices(), appearance: oneOf("plain", "card") };
const toggles = { options: choices(), orientation: oneOf("horizontal", "vertical") };
const specific: Record<FieldKind, Checks> = {
  text: {
    inputType: oneOf("text", "email", "password", "search", "tel", "url"),
    placeholder: string,
    autoComplete: string,
    maxLength: nonnegativeInteger,
    inputMode: oneOf("none", "text", "decimal", "numeric", "tel", "search", "email", "url"),
  },
  password: {
    placeholder: string,
    autoComplete: string,
    maxLength: nonnegativeInteger,
    inputMode: oneOf("none", "text", "decimal", "numeric", "tel", "search", "email", "url"),
    showPasswordLabel: string,
    hidePasswordLabel: string,
  },
  slug: {
    placeholder: string,
    autoComplete: string,
    maxLength: nonnegativeInteger,
    inputMode: oneOf("none", "text", "decimal", "numeric", "tel", "search", "email", "url"),
    normalizeOnBlur: boolean,
  },
  currency: {
    currency: (v) => typeof v === "string" && /^[A-Z]{3}$/.test(v),
    placeholder: string,
    maxFractionDigits: nonnegativeInteger,
    allowNegative: boolean,
    formattedLabel: string,
  },
  "color-palette": { options: choices(false, true), appearance: oneOf("plain", "card") },
  textarea: { rows: positiveInteger, maxLength: nonnegativeInteger, placeholder: string },
  number: { min: number, max: number, step, placeholder: string },
  checkbox: {},
  switch: {},
  select: { options: choices(), placeholder: string, emptyMessage: string, optionsError: string },
  radio: cards,
  "checkbox-group": cards,
  "date-time": {
    inputType: oneOf("date", "month", "time", "datetime-local"),
    min: string,
    max: string,
    step,
  },
  "date-range": { startLabel: string, endLabel: string, min: string, max: string },
  quarter: { minYear: positiveInteger, maxYear: positiveInteger },
  decimal: { locale: isLocale, currency: nonEmpty, placeholder: string },
  code: {
    length: positiveInteger,
    autoComplete: oneOf("off", "one-time-code"),
    placeholder: string,
  },
  range: { min: integer, max: integer, step: positiveInteger },
  "searchable-select": searchable,
  "searchable-multiple": searchable,
  segmented: toggles,
  "toggle-group": toggles,
};
/** Checks transport shape, not business rules, allowed paths or submitted values. */
export function parseFieldDescriptor(raw: unknown): FieldDescriptor {
  if (!isPlainObject(raw)) throw new TypeError("Unknown Field Kit field type.");
  const { type: rawType, min: rawMin, max: rawMax, step: rawStep, minYear, maxYear } = raw;
  if (typeof rawType !== "string" || !Object.hasOwn(specific, rawType))
    throw new TypeError("Unknown Field Kit field type.");
  const type = rawType as FieldKind;
  const required = [
    "type",
    "name",
    "label",
    ...(Object.hasOwn(specific[type], "options") ? ["options"] : []),
    ...(type === "currency" ? ["currency"] : []),
  ];
  const checks = { ...common, ...specific[type], type: oneOf(type) };
  if (!records(raw, checks, required) || (type === "range" && Object.hasOwn(raw, "required")))
    throw new TypeError(`Invalid ${type} field descriptor.`);
  if (type === "range") {
    const min = Number(rawMin ?? 0),
      max = Number(rawMax ?? 100),
      stride = Number(rawStep ?? 1);
    if (max <= min || !Number.isSafeInteger(max - min) || stride > max - min)
      throw new TypeError("Invalid range bounds or step.");
  }
  if (
    type === "number" &&
    typeof rawMin === "number" &&
    typeof rawMax === "number" &&
    rawMax < rawMin
  )
    throw new TypeError("Invalid number bounds.");
  if (type === "quarter" && Number(maxYear ?? 9999) < Number(minYear ?? 1))
    throw new TypeError("Invalid quarter year bounds.");
  if (
    (type === "date-time" || type === "date-range") &&
    typeof rawMin === "string" &&
    typeof rawMax === "string" &&
    rawMax < rawMin
  )
    throw new TypeError("Invalid date bounds.");
  return raw as unknown as FieldDescriptor;
}
