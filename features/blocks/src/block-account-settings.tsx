"use client";

import { z } from "zod";
import { CheckboxField } from "./kit/checkbox";
import { FormKit, type FormKitServerErrors, useFormKitLocalization } from "./kit/form";
import { TextField } from "./kit/text";

const schema = z.object({
  displayName: z.string().trim().min(2, "Enter at least two characters.").max(80),
  email: z.email("Enter a valid email address."),
  updates: z.boolean(),
});

export type AccountSettingsInput = z.input<typeof schema>;
export type AccountSettingsValues = z.output<typeof schema>;

const initialValues: AccountSettingsInput = {
  displayName: "",
  email: "",
  updates: false,
};

export type AccountSettingsBlockProps = {
  onSubmit: (values: AccountSettingsValues) => void | Promise<void>;
  isPending?: boolean;
  mapServerError?: (error: unknown) => FormKitServerErrors<AccountSettingsInput>;
  defaultValues?: Partial<AccountSettingsInput>;
};

export function AccountSettingsBlock({
  onSubmit,
  isPending = false,
  mapServerError,
  defaultValues,
}: AccountSettingsBlockProps) {
  const localized = useFormKitLocalization();
  return (
    <section
      aria-label="Account settings"
      className="@container/block mx-auto w-full max-w-lg rounded-lg border border-border bg-background p-4"
    >
      <div className="mb-5 space-y-1.5">
        <h2 className="font-heading text-lg font-semibold tracking-tight">
          {localized.text("Account settings")}
        </h2>
        <p className="text-sm text-muted-foreground">
          {localized.text("A profile editor with notification preference, validation and reset.")}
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
              name="displayName"
              render={({ field, fieldState }) => (
                <TextField
                  label="Display name"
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
              name="updates"
              render={({ field, fieldState }) => (
                <CheckboxField
                  label="Product updates"
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  error={fieldState.error?.message}
                  disabled={formState.isSubmitting || isPending}
                  description="Receive occasional product news."
                />
              )}
            />
            <FormKit.Actions className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
              <FormKit.Reset>Reset</FormKit.Reset>
              <FormKit.Submit>Save changes</FormKit.Submit>
            </FormKit.Actions>
          </>
        )}
      </FormKit>
    </section>
  );
}
