import type { ReactNode } from "react";
import type { FieldPath, FieldPathValue, FieldValues, UseFormReturn } from "react-hook-form";
import type { FormKitProps } from "../form-kit.types";
import type { FieldDescriptorFor } from "./field-config.bridge";

/** Each descriptor's kind and options must match the editable value at its exact path. */
export type FormFieldDefinition<
  TInput extends FieldValues,
  Name extends FieldPath<TInput> = FieldPath<TInput>,
> =
  Name extends FieldPath<TInput>
    ? FieldDescriptorFor<FieldPathValue<TInput, Name>> & { name: Name }
    : never;

export type ConfiguredFieldsProps<
  TInput extends FieldValues,
  TOutput extends FieldValues = TInput,
> = {
  control: UseFormReturn<TInput, unknown, TOutput>["control"];
  fields: readonly FormFieldDefinition<NoInfer<TInput>>[];
  className?: string;
};

export type ConfiguredFormProps<
  TInput extends FieldValues,
  TOutput extends FieldValues = TInput,
> = Omit<FormKitProps<TInput, TOutput>, "children"> & {
  fields: readonly FormFieldDefinition<NoInfer<TInput>>[];
  fieldsClassName?: string;
  children?: ReactNode | ((form: UseFormReturn<TInput, unknown, TOutput>) => ReactNode);
};
