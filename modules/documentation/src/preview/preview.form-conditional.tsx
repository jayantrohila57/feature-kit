"use client";

import { FieldKit } from "@features/field-kit/core";
import { CheckboxField } from "@features/field-kit/fields/checkbox";
import { TextField } from "@features/field-kit/fields/text";
import { FormKit, useFormContext, useFormKitPending, useWatch } from "@features/form-kit";
import { useState } from "react";
import { z } from "zod";
import { PreviewFormContent, PreviewFormFooter } from "./preview.form-card";
import { DocsPreview } from "./preview.panel";

const schema = z
  .object({
    business: z.boolean(),
    company: z.string().trim().optional(),
  })
  .superRefine(({ business, company }, context) => {
    if (business && !company) {
      context.addIssue({ code: "custom", path: ["company"], message: "Enter a company name." });
    }
  })
  .transform(({ business, company }) =>
    business ? { business: true as const, company: company ?? "" } : { business: false as const },
  );

type Input = z.input<typeof schema>;
type Output = z.output<typeof schema>;

function BillingFields() {
  const { control } = useFormContext<Input, unknown, Output>();
  const business = useWatch({ control, name: "business" });
  const pending = useFormKitPending();

  return (
    <FieldKit>
      <FormKit.Field
        control={control}
        name="business"
        render={({ field }) => (
          <CheckboxField
            label="Invoice a company"
            name={field.name}
            value={field.value}
            onValueChange={field.onChange}
            onBlur={field.onBlur}
            ref={field.ref}
            disabled={pending}
          />
        )}
      />
      {business ? (
        <FormKit.Field
          name="company"
          control={control}
          defaultValue=""
          shouldUnregister
          render={({ field, fieldState }) => (
            <TextField
              label="Company name"
              name={field.name}
              value={field.value ?? ""}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              ref={field.ref}
              error={fieldState.error?.message}
              disabled={pending}
              required
            />
          )}
        />
      ) : (
        <p className="text-xs text-muted-foreground">
          Personal invoice: no company details are collected.
        </p>
      )}
    </FieldKit>
  );
}

export function ConditionalBillingForm() {
  const [submitted, setSubmitted] = useState<Output | null>(null);

  return (
    <div className="space-y-4">
      <FormKit
        schema={schema}
        defaultValues={{ business: false }}
        className="space-y-4 [&>[data-slot=form-kit-error]]:mx-(--card-spacing)"
        onSubmit={setSubmitted}
      >
        <PreviewFormContent>
          <BillingFields />
        </PreviewFormContent>
        <PreviewFormFooter className="flex flex-wrap justify-end gap-2">
          <FormKit.Reset onClick={() => setSubmitted(null)} />
          <FormKit.Submit>Review invoice</FormKit.Submit>
        </PreviewFormFooter>
      </FormKit>
      {submitted ? (
        <PreviewFormContent>
          <output
            className="block whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
            aria-live="polite"
          >
            {JSON.stringify(submitted, null, 2)}
          </output>
        </PreviewFormContent>
      ) : null}
    </div>
  );
}

export function FormConditionalPreview() {
  return (
    <DocsPreview
      contentLayout="form"
      registryItems={["form-kit", "field-checkbox", "field-text"]}
      consumerAliases
      sourceHref="/examples/form-conditional.tsx.txt"
      title="Conditional company billing"
      filename="conditional-billing.tsx"
      code={`"use client";

import { CheckboxField } from "@/src/features/field-kit/fields/field-checkbox";
import { FieldKit } from "@/src/features/field-kit/field-kit";
import { TextField } from "@/src/features/field-kit/fields/field-text";
import { FormKit, useFormContext, useFormKitPending, useWatch } from "@/src/features/form-kit";
import { useState } from "react";
import { z } from "zod";

const schema = z
  .object({
    business: z.boolean(),
    company: z.string().trim().optional(),
  })
  .superRefine(({ business, company }, context) => {
    if (business && !company) {
      context.addIssue({ code: "custom", path: ["company"], message: "Enter a company name." });
    }
  })
  .transform(({ business, company }) =>
    business ? { business: true as const, company: company ?? "" } : { business: false as const },
  );

type Input = z.input<typeof schema>;
type Output = z.output<typeof schema>;

function BillingFields() {
  const { control } = useFormContext<Input, unknown, Output>();
  const business = useWatch({ control, name: "business" });
  const pending = useFormKitPending();

  return (
    <FieldKit>
      <FormKit.Field
        control={control}
        name="business"
        render={({ field }) => (
          <CheckboxField
            label="Invoice a company"
            name={field.name}
            value={field.value}
            onValueChange={field.onChange}
            onBlur={field.onBlur}
            ref={field.ref}
            disabled={pending}
          />
        )}
      />
      {business ? (
        <FormKit.Field
          name="company"
          control={control}
          defaultValue=""
          shouldUnregister
          render={({ field, fieldState }) => (
            <TextField
              label="Company name"
              name={field.name}
              value={field.value ?? ""}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              ref={field.ref}
              error={fieldState.error?.message}
              disabled={pending}
              required
            />
          )}
        />
      ) : (
        <p className="text-xs text-muted-foreground">
          Personal invoice: no company details are collected.
        </p>
      )}
    </FieldKit>
  );
}

export function ConditionalBillingForm() {
  const [submitted, setSubmitted] = useState<Output | null>(null);

  return (
    <div className="space-y-4">
      <FormKit
        schema={schema}
        defaultValues={{ business: false }}
        className="space-y-4"
        onSubmit={setSubmitted}
      >
        <BillingFields />
        <FormKit.Actions className="flex flex-wrap justify-end gap-2">
          <FormKit.Reset onClick={() => setSubmitted(null)} />
          <FormKit.Submit>Review invoice</FormKit.Submit>
        </FormKit.Actions>
      </FormKit>
      {submitted ? (
        <output
          className="block whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
          aria-live="polite"
        >
          {JSON.stringify(submitted, null, 2)}
        </output>
      ) : null}
    </div>
  );
}`}
    >
      <ConditionalBillingForm />
    </DocsPreview>
  );
}
