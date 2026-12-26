"use client";

import { FieldKit } from "@features/field-kit/core";
import { CheckboxField } from "@features/field-kit/fields/checkbox";
import { TextField } from "@features/field-kit/fields/text";
import { FormKit } from "@features/form-kit";
import { useState } from "react";
import { z } from "zod";
import { PreviewFormContent, PreviewFormFooter } from "./preview.form-card";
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
      contentLayout="form"
      registryItems={["form-kit", "field-text", "field-checkbox"]}
      consumerAliases
      sourceHref="/examples/form-kit.tsx.txt"
      filename="create-profile.tsx"
      title="Create a profile"
      code={`"use client";

import { FieldKit } from "@/src/features/field-kit/field-kit";
import { TextField } from "@/src/features/field-kit/fields/field-text";
import { CheckboxField } from "@/src/features/field-kit/fields/field-checkbox";
import { FormKit } from "@/src/features/form-kit";
import { useState } from "react";
import { z } from "zod";

const schema = z.object({
  name: z.string().trim().min(2, "Enter at least two characters."),
  email: z.email("Enter a valid email."),
  updates: z.boolean(),
});

const defaultValues = { name: "", email: "", updates: false };

export function CreateProfile() {
  const [result, setResult] = useState("");
  return (
    <div className="space-y-4">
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
    </div>
  );
}`}
    >
      <FormKit
        schema={schema}
        defaultValues={defaultValues}
        onSubmit={(values) => {
          setResult(JSON.stringify(values, null, 2));
        }}
        className="space-y-4 [&>[data-slot=form-kit-error]]:mx-(--card-spacing)"
      >
        {({ control, formState }) => (
          <>
            <PreviewFormContent>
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
            </PreviewFormContent>
            <PreviewFormFooter className="flex justify-end gap-2">
              <FormKit.Reset onClick={() => setResult("")} />
              <FormKit.Submit>Save profile</FormKit.Submit>
            </PreviewFormFooter>
          </>
        )}
      </FormKit>
      {result ? (
        <PreviewFormContent>
          <output
            aria-live="polite"
            className="mt-4 block whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
          >
            {result}
          </output>
        </PreviewFormContent>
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
      contentLayout="form"
      registryItems={["form-kit", "field-text"]}
      consumerAliases
      sourceHref="/examples/form-kit.tsx.txt"
      filename="recover-project.tsx"
      title="Recover from a failed save"
      code={`"use client";

import { TextField } from "@/src/features/field-kit/fields/field-text";
import { FormKit } from "@/src/features/form-kit";
import { useState } from "react";
import { z } from "zod";

const recoverySchema = z.object({
  name: z.string().trim().min(2, "Enter a project name."),
});

class DemoConflict extends Error {}

export function RecoverProject() {
  const [saved, setSaved] = useState("");
  return (
    <div className="space-y-4">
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
    </div>
  );
}`}
    >
      <PreviewFormContent>
        <p className="mb-4 text-xs text-muted-foreground">
          Local simulation only. Save “existing” to trigger a conflict, then change the name and
          retry.
        </p>
      </PreviewFormContent>
      <FormKit
        schema={recoverySchema}
        defaultValues={{ name: "existing" }}
        className="space-y-4 [&>[data-slot=form-kit-error]]:mx-(--card-spacing)"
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
            <PreviewFormContent>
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
            </PreviewFormContent>
            <PreviewFormFooter className="flex flex-wrap justify-end gap-2">
              <FormKit.Reset onClick={() => setSaved("")} />
              <FormKit.Submit pendingChildren="Saving…">Save project</FormKit.Submit>
            </PreviewFormFooter>
          </>
        )}
      </FormKit>
      {saved ? (
        <PreviewFormContent>
          <p role="status" className="mt-4 border border-border bg-secondary px-3 py-2 text-sm">
            Project saved: {saved}
          </p>
        </PreviewFormContent>
      ) : null}
    </DocsPreview>
  );
}
