"use client";

import { useId } from "react";
import { z } from "zod";
import { CheckboxField } from "./kit/checkbox";
import { FormKit, type FormKitServerErrors, useFormKitLocalization } from "./kit/form";
import { TextField } from "./kit/text";

const schema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
  remember: z.boolean(),
});

export type SignInInput = z.input<typeof schema>;
export type SignInValues = z.output<typeof schema>;

const initialValues: SignInInput = {
  email: "",
  password: "",
  remember: false,
};

export type SignInBlockProps = {
  onSubmit: (values: SignInValues) => void | Promise<void>;
  isPending?: boolean;
  mapServerError?: (error: unknown) => FormKitServerErrors<SignInInput>;
  forgotPasswordHref?: string;
  /** Choose a heading level appropriate to the parent section. The standalone default is h2. */
  heading?: "h2" | "h3" | "h4" | "h5" | "h6";
};

export function SignInBlock({
  onSubmit,
  isPending = false,
  mapServerError,
  forgotPasswordHref,
  heading: Heading = "h2",
}: SignInBlockProps) {
  const localized = useFormKitLocalization();
  const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      className="@container/block mx-auto w-full max-w-sm rounded-lg border border-border bg-background p-4"
    >
      <div className="mb-5 space-y-1.5">
        <Heading id={headingId} className="font-heading text-lg font-semibold tracking-tight">
          {localized.text("Sign in")}
        </Heading>
        <p className="text-sm text-muted-foreground">
          {localized.text("Email and password credentials with validation and pending state.")}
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
                  autoComplete="username"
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
                  autoComplete="current-password"
                  required
                />
              )}
            />
            <FormKit.Field
              control={control}
              name="remember"
              render={({ field, fieldState }) => (
                <CheckboxField
                  label="Keep me signed in"
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  error={fieldState.error?.message}
                  disabled={formState.isSubmitting || isPending}
                />
              )}
            />
            {forgotPasswordHref && (
              <a
                href={forgotPasswordHref}
                className="inline-flex text-sm text-link hover:underline"
              >
                Forgot password?
              </a>
            )}
            <FormKit.Actions className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
              <FormKit.Submit pendingChildren="Signing in…" className="w-full">
                Sign in
              </FormKit.Submit>
            </FormKit.Actions>
          </>
        )}
      </FormKit>
    </section>
  );
}
