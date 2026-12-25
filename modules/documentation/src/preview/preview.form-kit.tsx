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
      registryItems={["field-kit", "form-kit"]}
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

const recoverySchema = z.object({
  name: z.string().trim().min(2, "Enter a project name."),
});

class DemoConflict extends Error {}

export function FormRecoveryPreview() {
  const [saved, setSaved] = useState("");
  return (
    <DocsPreview
      registryItems={["field-kit", "form-kit"]}
      title="Recover from a failed save"
      code={`const schema = z.object({ name: z.string().trim().min(2, "Enter a project name.") });
class DemoConflict extends Error {}
<FormKit
  schema={schema}
  defaultValues={{ name: "existing" }}
  onSubmit={async ({ name }) => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    if (name.toLowerCase() === "existing") throw new DemoConflict();
    setSaved(name);
  }}
  mapServerError={(error) =>
    error instanceof DemoConflict
      ? { fields: { name: "This project name is already in use." } }
      : { form: "Could not save the project. Try again." }
  }
>
  {({ control, formState }) => (
    <>
      <FormKit.Field control={control} name="name" render={({ field, fieldState }) => (
        <TextField label="Project name" name={field.name} value={field.value}
          onValueChange={field.onChange} onBlur={field.onBlur} ref={field.ref}
          error={fieldState.error?.message} disabled={formState.isSubmitting} required />
      )} />
      <FormKit.Actions>
        <FormKit.Reset />
        <FormKit.Submit pendingChildren="Saving…">Save project</FormKit.Submit>
      </FormKit.Actions>
    </>
  )}
</FormKit>`}
    >
      <p className="mb-4 text-xs text-muted-foreground">
        Local simulation only. Save “existing” to trigger a conflict, then change the name and
        retry.
      </p>
      <FormKit
        schema={recoverySchema}
        defaultValues={{ name: "existing" }}
        className="space-y-4"
        onSubmit={async ({ name }) => {
          setSaved("");
          await new Promise((resolve) => setTimeout(resolve, 800));
          if (name.toLowerCase() === "existing") throw new DemoConflict();
          setSaved(name);
        }}
        mapServerError={(error) =>
          error instanceof DemoConflict
            ? { fields: { name: "This project name is already in use." } }
            : { form: "Could not save the project. Try again." }
        }
      >
        {({ control, formState }) => (
          <>
            <FormKit.Field
              control={control}
              name="name"
              render={({ field, fieldState }) => (
                <TextField
                  label="Project name"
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
            <FormKit.Actions className="flex flex-wrap justify-end gap-2">
              <FormKit.Reset onClick={() => setSaved("")} />
              <FormKit.Submit pendingChildren="Saving…">Save project</FormKit.Submit>
            </FormKit.Actions>
          </>
        )}
      </FormKit>
      {saved ? (
        <p role="status" className="mt-4 border border-border bg-secondary px-3 py-2 text-sm">
          Project saved: {saved}
        </p>
      ) : null}
    </DocsPreview>
  );
}
