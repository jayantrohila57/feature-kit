"use client";

import { CheckboxField, FieldKit, TextField } from "@features/field-kit";
import { FormKit } from "@features/form-kit";
import { useState } from "react";
import { z } from "zod";
import { DocsPreview } from "./preview.panel";

const schema = z.object({
  name: z.string().trim().min(2, "Enter at least two characters."),
  email: z.email("Enter a valid email."),
  updates: z.boolean(),
});

const defaultValues = { name: "", email: "", updates: false };

export function FormKitPreview() {
  const [result, setResult] = useState("");
  return (
    <DocsPreview
      title="Create a profile"
      code={`<FormKit schema={schema} defaultValues={defaultValues} onSubmit={save}>
  {({ control }) => (
    <>
      <FormKit.Field control={control} name="name" render={({ field, fieldState }) => (
        <TextField label="Name" name={field.name} value={field.value} onValueChange={field.onChange} onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message} />
      )} />
      <FormKit.Actions>
        <FormKit.Reset />
        <FormKit.Submit>Save</FormKit.Submit>
      </FormKit.Actions>
    </>
  )}
</FormKit>`}
    >
      <FormKit
        schema={schema}
        defaultValues={defaultValues}
        onSubmit={(values) => {
          setResult(JSON.stringify(values, null, 2));
        }}
        className="space-y-4"
      >
        {({ control, formState }) => (
          <>
            <FieldKit>
              <FormKit.Field
                control={control}
                name="name"
                render={({ field, fieldState }) => (
                  <TextField
                    label="Name"
                    name={field.name}
                    value={field.value}
                    onValueChange={field.onChange}
                    onBlur={field.onBlur}
                    ref={field.ref}
                    error={fieldState.error?.message}
                    disabled={formState.isSubmitting}
                    required
                  />
                )}
              />
              <FormKit.Field
                control={control}
                name="email"
                render={({ field, fieldState }) => (
                  <TextField
                    label="Email"
                    type="email"
                    name={field.name}
                    value={field.value}
                    onValueChange={field.onChange}
                    onBlur={field.onBlur}
                    ref={field.ref}
                    error={fieldState.error?.message}
                    disabled={formState.isSubmitting}
                    required
                  />
                )}
              />
              <FormKit.Field
                control={control}
                name="updates"
                render={({ field }) => (
                  <CheckboxField
                    label="Receive updates"
                    name={field.name}
                    value={field.value}
                    onValueChange={field.onChange}
                    onBlur={field.onBlur}
                    ref={field.ref}
                    disabled={formState.isSubmitting}
                  />
                )}
              />
            </FieldKit>
            <FormKit.Actions className="flex justify-end gap-2">
              <FormKit.Reset onClick={() => setResult("")} />
              <FormKit.Submit>Save profile</FormKit.Submit>
            </FormKit.Actions>
          </>
        )}
      </FormKit>
      {result ? (
        <output
          aria-live="polite"
          className="mt-4 block whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
        >
          {result}
        </output>
      ) : null}
    </DocsPreview>
  );
}
