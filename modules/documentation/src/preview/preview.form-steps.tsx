"use client";

import { FieldKit } from "@features/field-kit/core";
import { CheckboxField } from "@features/field-kit/fields/checkbox";
import { RadioField } from "@features/field-kit/fields/radio";
import { TextField } from "@features/field-kit/fields/text";
import { type FieldPath, FormKit, useFormContext, useFormKitPending } from "@features/form-kit";
import { Button } from "@packages/ui/components/button";
import { useRef, useState } from "react";
import { z } from "zod";
import { PreviewFormContent, PreviewFormFooter } from "./preview.form-card";
import { DocsPreview } from "./preview.panel";

const schema = z.object({
  label: z.string().trim().min(2, "Enter at least two characters."),
  density: z
    .enum(["compact", "comfortable"])
    .nullable()
    .refine((value) => value !== null, "Choose a density."),
  hints: z.boolean(),
});

type Input = z.input<typeof schema>;

const steps = [
  { title: "Label", fields: ["label"] },
  { title: "Display", fields: ["density"] },
  { title: "Preferences", fields: ["hints"] },
] satisfies { title: string; fields: FieldPath<Input>[] }[];

function StepControls({ step, setStep }: { step: number; setStep: (step: number) => void }) {
  const { control, trigger } = useFormContext<Input>();
  const pending = useFormKitPending();
  const [checking, setChecking] = useState(false);
  const checkingRef = useRef(false);
  const last = step === steps.length - 1;

  async function next() {
    const active = steps[step];
    if (!active || last || pending || checkingRef.current) return;
    checkingRef.current = true;
    setChecking(true);
    try {
      // Validate just this step before navigating forward.
      if (await trigger(active.fields, { shouldFocus: true })) setStep(step + 1);
    } finally {
      checkingRef.current = false;
      setChecking(false);
    }
  }

  return (
    <>
      <PreviewFormContent>
        <div className="space-y-2">
          <p role="status" className="text-sm font-medium">
            Step {step + 1} of {steps.length} · {steps[step]?.title}
          </p>
          <ol className="grid grid-cols-3 gap-1 text-xs text-muted-foreground">
            {steps.map((item, index) => (
              <li
                key={item.title}
                aria-current={index === step ? "step" : undefined}
                className="min-w-0 border-t-2 border-border pt-2 aria-current:border-primary aria-current:text-foreground"
              >
                {item.title}
              </li>
            ))}
          </ol>
        </div>
        <FieldKit>
          {step === 0 ? (
            <FormKit.Field
              control={control}
              name="label"
              render={({ field, fieldState }) => (
                <TextField
                  label="Preference label"
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  error={fieldState.error?.message}
                  disabled={pending}
                  required
                />
              )}
            />
          ) : null}
          {step === 1 ? (
            <FormKit.Field
              control={control}
              name="density"
              render={({ field, fieldState }) => (
                <RadioField
                  label="Display density"
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  error={fieldState.error?.message}
                  options={[
                    { value: "compact", label: "Compact" },
                    { value: "comfortable", label: "Comfortable" },
                  ]}
                  disabled={pending}
                  required
                />
              )}
            />
          ) : null}
          {step === 2 ? (
            <FormKit.Field
              control={control}
              name="hints"
              render={({ field }) => (
                <CheckboxField
                  label="Show hints"
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  disabled={pending}
                />
              )}
            />
          ) : null}
        </FieldKit>
      </PreviewFormContent>
      <PreviewFormFooter className="flex flex-wrap justify-between gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={step === 0 || pending || checking}
          onClick={() => setStep(step - 1)}
        >
          Back
        </Button>
        {last ? (
          <FormKit.Submit pendingChildren="Saving…">Finish</FormKit.Submit>
        ) : (
          <Button type="button" disabled={pending || checking} onClick={next}>
            {checking ? "Checking…" : "Next"}
          </Button>
        )}
      </PreviewFormFooter>
    </>
  );
}

export function PreferenceStepsForm() {
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState<Input | null>(null);

  return (
    <div className="space-y-4">
      <FormKit
        schema={schema}
        defaultValues={{ label: "", density: null, hints: false }}
        className="space-y-4 [&>[data-slot=form-kit-error]]:mx-(--card-spacing)"
        onSubmitCapture={(event) => {
          // Block implicit native submit (e.g. Enter) before the final step.
          if (step !== steps.length - 1) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
        onSubmit={(values) => {
          setSubmitted(values);
        }}
      >
        <StepControls step={step} setStep={setStep} />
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

export function FormStepsPreview() {
  return (
    <DocsPreview
      contentLayout="form"
      registryItems={["form-kit", "field-text", "field-radio", "field-checkbox"]}
      consumerAliases
      sourceHref="/examples/form-steps.tsx.txt"
      title="Three-step preference form"
      filename="preference-steps.tsx"
      code={`"use client";

import { CheckboxField } from "@/src/features/field-kit/fields/field-checkbox";
import { FieldKit } from "@/src/features/field-kit/field-kit";
import { RadioField } from "@/src/features/field-kit/fields/field-radio";
import { TextField } from "@/src/features/field-kit/fields/field-text";
import { type FieldPath, FormKit, useFormContext, useFormKitPending } from "@/src/features/form-kit";
import { Button } from "@/components/ui/button";
import { useRef, useState } from "react";
import { z } from "zod";

const schema = z.object({
  label: z.string().trim().min(2, "Enter at least two characters."),
  density: z
    .enum(["compact", "comfortable"])
    .nullable()
    .refine((value) => value !== null, "Choose a density."),
  hints: z.boolean(),
});

type Input = z.input<typeof schema>;

const steps = [
  { title: "Label", fields: ["label"] },
  { title: "Display", fields: ["density"] },
  { title: "Preferences", fields: ["hints"] },
] satisfies { title: string; fields: FieldPath<Input>[] }[];

function StepControls({ step, setStep }: { step: number; setStep: (step: number) => void }) {
  const { control, trigger } = useFormContext<Input>();
  const pending = useFormKitPending();
  const [checking, setChecking] = useState(false);
  const checkingRef = useRef(false);
  const last = step === steps.length - 1;

  async function next() {
    const active = steps[step];
    if (!active || last || pending || checkingRef.current) return;
    checkingRef.current = true;
    setChecking(true);
    try {
      // Validate just this step before navigating forward.
      if (await trigger(active.fields, { shouldFocus: true })) setStep(step + 1);
    } finally {
      checkingRef.current = false;
      setChecking(false);
    }
  }

  return (
    <>
      <div className="space-y-2">
        <p role="status" className="text-sm font-medium">
          Step {step + 1} of {steps.length} · {steps[step]?.title}
        </p>
        <ol className="grid grid-cols-3 gap-1 text-xs text-muted-foreground">
          {steps.map((item, index) => (
            <li
              key={item.title}
              aria-current={index === step ? "step" : undefined}
              className="min-w-0 border-t-2 border-border pt-2 aria-current:border-primary aria-current:text-foreground"
            >
              {item.title}
            </li>
          ))}
        </ol>
      </div>
      <FieldKit>
        {step === 0 ? (
          <FormKit.Field
            control={control}
            name="label"
            render={({ field, fieldState }) => (
              <TextField
                label="Preference label"
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
                disabled={pending}
                required
              />
            )}
          />
        ) : null}
        {step === 1 ? (
          <FormKit.Field
            control={control}
            name="density"
            render={({ field, fieldState }) => (
              <RadioField
                label="Display density"
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
                options={[
                  { value: "compact", label: "Compact" },
                  { value: "comfortable", label: "Comfortable" },
                ]}
                disabled={pending}
                required
              />
            )}
          />
        ) : null}
        {step === 2 ? (
          <FormKit.Field
            control={control}
            name="hints"
            render={({ field }) => (
              <CheckboxField
                label="Show hints"
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                disabled={pending}
              />
            )}
          />
        ) : null}
      </FieldKit>
      <FormKit.Actions className="flex flex-wrap justify-between gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={step === 0 || pending || checking}
          onClick={() => setStep(step - 1)}
        >
          Back
        </Button>
        {last ? (
          <FormKit.Submit pendingChildren="Saving…">Finish</FormKit.Submit>
        ) : (
          <Button type="button" disabled={pending || checking} onClick={next}>
            {checking ? "Checking…" : "Next"}
          </Button>
        )}
      </FormKit.Actions>
    </>
  );
}

export function PreferenceStepsForm() {
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState<Input | null>(null);

  return (
    <div className="space-y-4">
      <FormKit
        schema={schema}
        defaultValues={{ label: "", density: null, hints: false }}
        className="space-y-4"
        onSubmitCapture={(event) => {
          // Block implicit native submit (e.g. Enter) before the final step.
          if (step !== steps.length - 1) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
        onSubmit={(values) => {
          setSubmitted(values);
        }}
      >
        <StepControls step={step} setStep={setStep} />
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
      <PreferenceStepsForm />
    </DocsPreview>
  );
}
