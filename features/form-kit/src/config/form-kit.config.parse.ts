import type { FieldValues } from "react-hook-form";
import { type FieldDescriptor, parseFieldDescriptor } from "./field-config.bridge";
import type { FormFieldDefinition } from "./form-kit.config.types";

function structure(field: FieldDescriptor) {
  const rest = Object.fromEntries(
    Object.entries(field).filter(([key]) => key !== "label" && key !== "description"),
  );
  // Presentation strings may be supplied by validated data, but retain trusted interaction constraints.
  return JSON.stringify(rest, (_key, value: unknown) => {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)));
    }
    return value;
  });
}

/**
 * Validate transported JSON syntax and restrict it to locally approved typed fields.
 * Data may choose their order/subset and replace labels/descriptions, not kinds, paths,
 * options or other interaction constraints.
 */
export function parseFormConfig<TInput extends FieldValues>(
  raw: unknown,
  allowedFields: readonly FormFieldDefinition<TInput>[],
): FormFieldDefinition<TInput>[] {
  if (!Array.isArray(raw)) throw new TypeError("Form configuration must be an array.");
  const approved = new Map<string, FormFieldDefinition<TInput>>(
    allowedFields.map((field) => [field.name, field]),
  );
  if (approved.size !== allowedFields.length) {
    throw new TypeError("Approved form configuration contains duplicate names.");
  }
  if (raw.length > approved.size) throw new TypeError("Too many configured fields.");

  const seen = new Set<string>();
  return raw.map((item: unknown) => {
    const parsed = parseFieldDescriptor(item);
    if (seen.has(parsed.name)) throw new TypeError(`Duplicate field: ${parsed.name}.`);
    seen.add(parsed.name);
    const trusted = approved.get(parsed.name);
    if (!trusted || structure(parseFieldDescriptor(trusted)) !== structure(parsed)) {
      throw new TypeError(`Unapproved field or configuration: ${parsed.name}.`);
    }
    return {
      ...trusted,
      label: parsed.label,
      ...(parsed.description !== undefined ? { description: parsed.description } : {}),
    };
  });
}
