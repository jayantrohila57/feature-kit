"use client";

import type { FieldPath, FieldValues, UseFormReturn } from "react-hook-form";
import { useController } from "react-hook-form";
import { FormKit, useFormKitPending } from "../form-kit";
import { FieldConfig, type FieldDescriptor, type FieldValueOf } from "./field-config.bridge";
import type {
  ConfiguredFieldsProps,
  ConfiguredFormProps,
  FormFieldDefinition,
} from "./form-kit.config.types";

function ConfiguredField<TInput extends FieldValues, TOutput extends FieldValues>({
  control,
  descriptor,
}: {
  control: UseFormReturn<TInput, unknown, TOutput>["control"];
  descriptor: FormFieldDefinition<TInput>;
}) {
  const { field, fieldState } = useController({
    control,
    name: descriptor.name as FieldPath<TInput>,
  });
  const pending = useFormKitPending();

  // The mapped public descriptor type pairs each legal path with the correct kind.
  // At the runtime dispatch boundary the discriminated union is erased; RHF remains
  // the sole owner of editable values, while the shared renderer owns presentation.
  return (
    <FieldConfig<FieldDescriptor>
      field={descriptor as FieldDescriptor}
      value={field.value as FieldValueOf<FieldDescriptor>}
      onValueChange={field.onChange}
      onBlur={field.onBlur}
      ref={field.ref}
      {...(pending ? { disabled: true } : {})}
      {...(fieldState.error?.message ? { error: fieldState.error.message } : {})}
    />
  );
}

/** Render declarative fields into an existing Form Kit owner. */
export function ConfiguredFields<TInput extends FieldValues, TOutput extends FieldValues = TInput>({
  control,
  fields,
  className = "grid min-w-0 gap-3",
}: ConfiguredFieldsProps<TInput, TOutput>) {
  if (new Set(fields.map((field) => field.name)).size !== fields.length) {
    throw new TypeError("Configured form fields must have unique names.");
  }

  return (
    <div data-slot="configured-form-fields" className={className}>
      {fields.map((descriptor) => (
        <ConfiguredField<TInput, TOutput>
          key={descriptor.name}
          descriptor={descriptor}
          control={control}
        />
      ))}
    </div>
  );
}

/** Optional convenience wrapper; native Form Kit still owns validation and submission. */
export function ConfiguredForm<TInput extends FieldValues, TOutput extends FieldValues = TInput>({
  fields,
  fieldsClassName,
  children,
  ...form
}: ConfiguredFormProps<TInput, TOutput>) {
  return (
    <FormKit<TInput, TOutput> {...form}>
      {(methods) => (
        <>
          <ConfiguredFields<TInput, TOutput>
            control={methods.control}
            fields={fields}
            {...(fieldsClassName !== undefined ? { className: fieldsClassName } : {})}
          />
          {typeof children === "function" ? children(methods) : children}
        </>
      )}
    </FormKit>
  );
}
