"use client";

import { useId } from "react";
import { z } from "zod";
import { FormKit, type FormKitServerErrors, useFormKitLocalization } from "./kit/form";
import { TextField } from "./kit/text";

const schema = z.object({
  email: z.email("Enter a valid email address."),
});

export type PasswordResetInput = z.input<typeof schema>;
export type PasswordResetValues = z.output<typeof schema>;

const initialValues: PasswordResetInput = {
  email: "",
};

export type PasswordResetBlockProps = {
  onSubmit: (values: PasswordResetValues) => void | Promise<void>;
  isPending?: boolean;
  mapServerError?: (error: unknown) => FormKitServerErrors<PasswordResetInput>;
  /** Choose a heading level appropriate to the parent section. The standalone default is h2. */
  heading?: "h2" | "h3" | "h4" | "h5" | "h6";
};

export function PasswordResetBlock({
  onSubmit,
  isPending = false,
  mapServerError,
  heading: Heading = "h2",
}: PasswordResetBlockProps) {
  const localized = useFormKitLocalization();
  const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      className="@container/block mx-auto w-full max-w-sm rounded-lg border border-border bg-background p-4"
    >
      <div className="mb-5 space-y-1.5">
        <Heading id={headingId} className="font-heading text-lg font-semibold tracking-tight">
          {localized.text("Request password reset")}
        </Heading>
        <p className="text-sm text-muted-foreground">
          {localized.text("Email-based reset request with neutral acknowledgement.")}
        </p>
      </div>
      <FormKit
        schema={schema}
        defaultValues={initialValues}
        onSubmit={onSubmit}
        isPending={isPending}
        {...(mapServerError ? { mapServerError } : {})}
        resetOnSuccess
        className="space-y-4"
      >
        {({ control, formState }) => (
          <>
            <FormKit.Field
              control={control}
              name="email"
              render={({ field, fieldState }) => (
                <TextField
                  label="Email address"
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  error={fieldState.error?.message}
                  disabled={formState.isSubmitting || isPending}
                  type="email"
                  autoComplete="email"
                  required
                />
              )}
            />
            <FormKit.Actions className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
              <FormKit.Submit pendingChildren="Sending…" className="w-full">
                Send reset link
              </FormKit.Submit>
            </FormKit.Actions>
          </>
        )}
      </FormKit>
    </section>
  );
}
