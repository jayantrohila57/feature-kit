"use client";

import { useId } from "react";
import { z } from "zod";
import { FormKit, type FormKitServerErrors, useFormKitLocalization } from "./kit/form";
import { TextField } from "./kit/text";

const schema = z
  .object({
    name: z.string().trim().min(2, "Enter at least two characters.").max(80),
    email: z.email("Enter a valid email address."),
    password: z.string().min(8, "Use at least eight characters."),
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine(({ password, confirmPassword }) => password === confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords must match.",
  })
  .transform(({ name, email, password }) => ({ name, email, password }));

export type SignUpInput = z.input<typeof schema>;
export type SignUpValues = z.output<typeof schema>;

const initialValues: SignUpInput = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export type SignUpBlockProps = {
  onSubmit: (values: SignUpValues) => void | Promise<void>;
  isPending?: boolean;
  mapServerError?: (error: unknown) => FormKitServerErrors<SignUpInput>;
  /** Choose a heading level appropriate to the parent section. The standalone default is h2. */
  heading?: "h2" | "h3" | "h4" | "h5" | "h6";
};

export function SignUpBlock({
  onSubmit,
  isPending = false,
  mapServerError,
  heading: Heading = "h2",
}: SignUpBlockProps) {
  const localized = useFormKitLocalization();
  const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      className="@container/block mx-auto w-full max-w-sm rounded-lg border border-border bg-background p-4"
    >
      <div className="mb-5 space-y-1.5">
        <Heading id={headingId} className="font-heading text-lg font-semibold tracking-tight">
          {localized.text("Create account")}
        </Heading>
        <p className="text-sm text-muted-foreground">
          {localized.text("Registration with confirmed password and safe submission shape.")}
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
                  disabled={formState.isSubmitting || isPending}
                  autoComplete="name"
                  required
                />
              )}
            />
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
            <FormKit.Field
              control={control}
              name="password"
              render={({ field, fieldState }) => (
                <TextField
                  label="Password"
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  error={fieldState.error?.message}
                  disabled={formState.isSubmitting || isPending}
                  type="password"
                  autoComplete="new-password"
                  required
                />
              )}
            />
            <FormKit.Field
              control={control}
              name="confirmPassword"
              render={({ field, fieldState }) => (
                <TextField
                  label="Confirm password"
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  error={fieldState.error?.message}
                  disabled={formState.isSubmitting || isPending}
                  type="password"
                  autoComplete="new-password"
                  required
                />
              )}
            />
            <FormKit.Actions className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
              <FormKit.Submit pendingChildren="Creating account…" className="w-full">
                Create account
              </FormKit.Submit>
            </FormKit.Actions>
          </>
        )}
      </FormKit>
    </section>
  );
}
