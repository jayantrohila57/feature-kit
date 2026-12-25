"use client";

import { useId } from "react";
import { z } from "zod";
import { FormKit, type FormKitServerErrors, useFormKitLocalization } from "./kit/form";
import { TextField } from "./kit/text";
import { TextareaField } from "./kit/textarea";

const schema = z.object({
  name: z.string().trim().min(2, "Enter at least two characters.").max(80),
  slug: z
    .string()
    .trim()
    .min(3, "Enter at least three characters.")
    .max(50)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and single hyphens."),
  description: z.string().trim().max(280, "Keep the description within 280 characters."),
});

export type WorkspaceSetupInput = z.input<typeof schema>;
export type WorkspaceSetupValues = z.output<typeof schema>;

const initialValues: WorkspaceSetupInput = {
  name: "",
  slug: "",
  description: "",
};

export type WorkspaceSetupBlockProps = {
  onSubmit: (values: WorkspaceSetupValues) => void | Promise<void>;
  isPending?: boolean;
  mapServerError?: (error: unknown) => FormKitServerErrors<WorkspaceSetupInput>;
  defaultValues?: Partial<WorkspaceSetupInput>;
  /** Choose a heading level appropriate to the parent section. The standalone default is h2. */
  heading?: "h2" | "h3" | "h4" | "h5" | "h6";
};

export function WorkspaceSetupBlock({
  onSubmit,
  isPending = false,
  mapServerError,
  defaultValues,
  heading: Heading = "h2",
}: WorkspaceSetupBlockProps) {
  const localized = useFormKitLocalization();
  const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      className="@container/block mx-auto w-full max-w-lg rounded-lg border border-border bg-background p-4"
    >
      <div className="mb-5 space-y-1.5">
        <Heading id={headingId} className="font-heading text-lg font-semibold tracking-tight">
          {localized.text("Workspace setup")}
        </Heading>
        <p className="text-sm text-muted-foreground">
          {localized.text("An organization or workspace setup form with a validated slug.")}
        </p>
      </div>
      <FormKit
        schema={schema}
        defaultValues={{ ...initialValues, ...defaultValues }}
        onSubmit={onSubmit}
        isPending={isPending}
        {...(mapServerError ? { mapServerError } : {})}
        className="space-y-4"
      >
        {({ control, formState }) => (
          <>
            <FormKit.Field
              control={control}
              name="name"
              render={({ field, fieldState }) => (
                <TextField
                  label="Workspace name"
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  error={fieldState.error?.message}
                  disabled={formState.isSubmitting || isPending}
                  autoComplete="organization"
                  required
                />
              )}
            />
            <FormKit.Field
              control={control}
              name="slug"
              render={({ field, fieldState }) => (
                <TextField
                  label="Workspace slug"
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  error={fieldState.error?.message}
                  disabled={formState.isSubmitting || isPending}
                  placeholder="design-team"
                  description="Lowercase letters, numbers and hyphens."
                  required
                />
              )}
            />
            <FormKit.Field
              control={control}
              name="description"
              render={({ field, fieldState }) => (
                <TextareaField
                  label="Description"
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  error={fieldState.error?.message}
                  disabled={formState.isSubmitting || isPending}
                  placeholder="What is this workspace for?"
                  rows={3}
                />
              )}
            />
            <FormKit.Actions className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
              <FormKit.Reset>Reset</FormKit.Reset>
              <FormKit.Submit>Create workspace</FormKit.Submit>
            </FormKit.Actions>
          </>
        )}
      </FormKit>
    </section>
  );
}
