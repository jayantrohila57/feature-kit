"use client";

import { CheckboxGroupField, DateTimeField, FieldKit } from "@features/field-kit";
import { FormKit } from "@features/form-kit";
import { useState } from "react";
import { z } from "zod";
import { PreviewFormContent, PreviewFormFooter } from "./preview.form-card";
import { DocsPreview } from "./preview.panel";

const schema = z.object({
  date: z.iso
    .date()
    .nullable()
    .refine((date) => date !== null, "Choose a date."),
  channels: z.array(z.enum(["email", "push"])).min(1, "Choose at least one channel."),
});

const options = [
  { value: "email", label: "Email" },
  { value: "push", label: "Push notifications" },
];

const defaults: z.input<typeof schema> = { date: null, channels: [] };

const example = `const schema = z.object({
  date: z.iso.date().nullable().refine((date) => date !== null, "Choose a date."),
  channels: z.array(z.enum(["email", "push"])).min(1, "Choose at least one channel."),
});
const options = [
  { value: "email", label: "Email" },
  { value: "push", label: "Push notifications" },
];

<FormKit schema={schema} defaultValues={{ date: null, channels: [] }} onSubmit={review}>
  {({ control, formState }) => (
    <>
      <FieldKit>
        <FormKit.Field control={control} name="date" render={({ field, fieldState }) => (
          <DateTimeField label="Reminder date" name={field.name} value={field.value}
            onValueChange={field.onChange} onBlur={field.onBlur} ref={field.ref}
            error={fieldState.error?.message} disabled={formState.isSubmitting} required />
        )} />
        <FormKit.Field control={control} name="channels" render={({ field, fieldState }) => (
          <CheckboxGroupField label="Delivery channels" options={options}
            name={field.name} value={field.value} onValueChange={field.onChange}
            onBlur={field.onBlur} ref={field.ref} error={fieldState.error?.message}
            disabled={formState.isSubmitting} required />
        )} />
      </FieldKit>
      <FormKit.Actions>
        <FormKit.Reset />
        <FormKit.Submit>Review reminder</FormKit.Submit>
      </FormKit.Actions>
    </>
  )}
</FormKit>`;

export function FieldFormPreview() {
  const [result, setResult] = useState("");
  return (
    <DocsPreview
      contentLayout="form"
      mobileFirst
      registryItems={["field-kit", "form-kit"]}
      title="Date and multiple choices in a form"
      code={example}
    >
      <PreviewFormContent>
        <p className="mb-4 text-xs text-muted-foreground">
          Local preview only. No reminder is scheduled or sent.
        </p>
      </PreviewFormContent>
      <FormKit
        schema={schema}
        defaultValues={defaults}
        onSubmit={(values) => setResult(JSON.stringify(values, null, 2))}
        className="space-y-4 [&>[data-slot=form-kit-error]]:mx-(--card-spacing)"
      >
        {({ control, formState }) => (
          <>
            <PreviewFormContent>
              <FieldKit>
                <FormKit.Field
                  control={control}
                  name="date"
                  render={({ field, fieldState }) => (
                    <DateTimeField
                      label="Reminder date"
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
                  name="channels"
                  render={({ field, fieldState }) => (
                    <CheckboxGroupField
                      label="Delivery channels"
                      options={options}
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
              </FieldKit>
            </PreviewFormContent>
            <PreviewFormFooter className="flex flex-wrap justify-end gap-2">
              <FormKit.Reset onClick={() => setResult("")} />
              <FormKit.Submit>Review reminder</FormKit.Submit>
            </PreviewFormFooter>
          </>
        )}
      </FormKit>
      {result ? (
        <PreviewFormContent>
          <output
            className="mt-4 block whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
            aria-live="polite"
          >
            {result}
          </output>
        </PreviewFormContent>
      ) : null}
    </DocsPreview>
  );
}
