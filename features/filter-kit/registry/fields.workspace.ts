import type { FieldKit } from "@features/field-kit/core";

export { FieldKit, useFieldKit } from "@features/field-kit/core";
export { SelectField } from "@features/field-kit/fields/select";
export { TextField, type TextFieldProps } from "@features/field-kit/fields/text";
export type FieldKitLocalizationOptions = NonNullable<
  Parameters<typeof FieldKit>[0]["localization"]
>;
