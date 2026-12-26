"use client";

import { FieldKit } from "@features/field-kit/core";
import { NumberField } from "@features/field-kit/fields/number";
import { FormKit, useFormContext, useFormKitPending, useFormState } from "@features/form-kit";
import { useState } from "react";
import { z } from "zod";
import { PreviewFormContent, PreviewFormFooter } from "./preview.form-card";
import { DocsPreview } from "./preview.panel";

const schema = z
  .object({
    start: z.number().min(0).max(100).nullable(),
    end: z.number().min(0).max(100).nullable(),
  })
  .superRefine(async ({ start, end }, context) => {
    if (start === null) {
      context.addIssue({ code: "custom", path: ["start"], message: "Enter a start value." });
    }
    if (end === null) {
      context.addIssue({ code: "custom", path: ["end"], message: "Enter an end value." });
    }
    if (start === null || end === null) return;

    // A local asynchronous rule: the interval must be ascending and at most 30 units long.
    await new Promise((resolve) => setTimeout(resolve, 900));
    if (end <= start) {
      context.addIssue({
        code: "custom",
        path: ["end"],
        message: "End must be greater than start.",
      });
    } else if (end - start > 30) {
      context.addIssue({
        code: "custom",
        path: ["end"],
        message: "The interval cannot exceed 30 units.",
      });
    }
  });

type Input = z.input<typeof schema>;

function IntervalFields() {
  const { control } = useFormContext<Input>();
  const { isValidating } = useFormState({ control });
  const pending = useFormKitPending();

  return (
    <>
      <PreviewFormContent>
        <FieldKit>
          {(["start", "end"] as const).map((name) => (
            <FormKit.Field
              key={name}
              control={control}
              name={name}
              render={({ field, fieldState }) => (
                <NumberField
                  label={name === "start" ? "Start" : "End"}
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  error={fieldState.error?.message}
                  min={0}
                  max={100}
                  step={1}
                  disabled={pending}
                  required
                />
              )}
            />
          ))}
          <p role="status" className="text-xs text-muted-foreground">
            {isValidating
              ? "Checking the interval…"
              : "The interval must be positive and at most 30 units."}
          </p>
        </FieldKit>
      </PreviewFormContent>
      <PreviewFormFooter className="flex flex-wrap justify-end gap-2">
        <FormKit.Reset disabled={isValidating} />
        <FormKit.Submit disabled={isValidating} pendingChildren="Checking…">
          Validate interval
        </FormKit.Submit>
      </PreviewFormFooter>
    </>
  );
}

export function AsyncIntervalForm() {
  const [submitted, setSubmitted] = useState<Input | null>(null);

  return (
    <div className="space-y-4">
      <FormKit
        schema={schema}
        defaultValues={{ start: 20, end: 10 }}
        className="space-y-4 [&>[data-slot=form-kit-error]]:mx-(--card-spacing)"
        onSubmit={(values) => setSubmitted(values)}
      >
        <IntervalFields />
      </FormKit>
      {submitted ? (
        <PreviewFormContent>
          <output
            aria-live="polite"
            className="block whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
          >
            {JSON.stringify(submitted, null, 2)}
          </output>
        </PreviewFormContent>
      ) : null}
    </div>
  );
}

export function FormAsyncValidationPreview() {
  return (
    <DocsPreview
      contentLayout="form"
      registryItems={["form-kit", "field-number"]}
      consumerAliases
      sourceHref="/examples/form-async-validation.tsx.txt"
      title="Asynchronous interval validation"
      filename="async-interval.tsx"
      code={`"use client";

import { FieldKit } from "@/src/features/field-kit/field-kit";
import { NumberField } from "@/src/features/field-kit/fields/field-number";
import { FormKit, useFormContext, useFormKitPending, useFormState } from "@/src/features/form-kit";
import { useState } from "react";
import { z } from "zod";

const schema = z
  .object({
    start: z.number().min(0).max(100).nullable(),
    end: z.number().min(0).max(100).nullable(),
  })
  .superRefine(async ({ start, end }, context) => {
    if (start === null) {
      context.addIssue({ code: "custom", path: ["start"], message: "Enter a start value." });
    }
    if (end === null) {
      context.addIssue({ code: "custom", path: ["end"], message: "Enter an end value." });
    }
    if (start === null || end === null) return;

    // A local asynchronous rule: the interval must be ascending and at most 30 units long.
    await new Promise((resolve) => setTimeout(resolve, 900));
    if (end <= start) {
      context.addIssue({
        code: "custom",
        path: ["end"],
        message: "End must be greater than start.",
      });
    } else if (end - start > 30) {
      context.addIssue({
        code: "custom",
        path: ["end"],
        message: "The interval cannot exceed 30 units.",
      });
    }
  });

type Input = z.input<typeof schema>;

function IntervalFields() {
  const { control } = useFormContext<Input>();
  const { isValidating } = useFormState({ control });
  const pending = useFormKitPending();

  return (
    <>
      <FieldKit>
        {(["start", "end"] as const).map((name) => (
          <FormKit.Field
            key={name}
            control={control}
            name={name}
            render={({ field, fieldState }) => (
              <NumberField
                label={name === "start" ? "Start" : "End"}
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
                min={0}
                max={100}
                step={1}
                disabled={pending}
                required
              />
            )}
          />
        ))}
        <p role="status" className="text-xs text-muted-foreground">
          {isValidating
            ? "Checking the interval…"
            : "The interval must be positive and at most 30 units."}
        </p>
      </FieldKit>
      <FormKit.Actions className="flex flex-wrap justify-end gap-2">
        <FormKit.Reset disabled={isValidating} />
        <FormKit.Submit disabled={isValidating} pendingChildren="Checking…">
          Validate interval
        </FormKit.Submit>
      </FormKit.Actions>
    </>
  );
}

export function AsyncIntervalForm() {
  const [submitted, setSubmitted] = useState<Input | null>(null);

  return (
    <div className="space-y-4">
      <FormKit
        schema={schema}
        defaultValues={{ start: 20, end: 10 }}
        className="space-y-4"
        onSubmit={(values) => setSubmitted(values)}
      >
        <IntervalFields />
      </FormKit>
      {submitted ? (
        <output
          aria-live="polite"
          className="block whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
        >
          {JSON.stringify(submitted, null, 2)}
        </output>
      ) : null}
    </div>
  );
}`}
    >
      <AsyncIntervalForm />
    </DocsPreview>
  );
}
