"use client";

import { FieldKit } from "@features/field-kit/core";
import { SelectField, type SelectFieldProps } from "@features/field-kit/fields/select";
import { FormKit, useFormContext, useFormKitPending, useWatch } from "@features/form-kit";
import { Button } from "@packages/ui/components/button";
import { useEffect, useState } from "react";
import { z } from "zod";
import { PreviewFormContent, PreviewFormFooter } from "./preview.form-card";
import { DocsPreview } from "./preview.panel";

type FieldOption = SelectFieldProps["options"][number];

const groups = [
  { value: "warm", label: "Warm colors" },
  { value: "cool", label: "Cool colors" },
  { value: "contrast", label: "High contrast (first request fails)" },
] as const;

const optionsByGroup: Record<string, readonly FieldOption[]> = {
  warm: [
    { value: "amber", label: "Amber" },
    { value: "coral", label: "Coral" },
  ],
  cool: [
    { value: "teal", label: "Teal" },
    { value: "indigo", label: "Indigo" },
  ],
  contrast: [
    { value: "black", label: "Black" },
    { value: "white", label: "White" },
  ],
};

const schema = z
  .object({
    group: z.string().nullable(),
    color: z.string().nullable(),
  })
  .superRefine(({ group, color }, context) => {
    const options =
      group && Object.hasOwn(optionsByGroup, group) ? optionsByGroup[group] : undefined;
    if (!options) {
      context.addIssue({ code: "custom", path: ["group"], message: "Choose a palette group." });
    }
    if (!options?.some((option) => option.value === color)) {
      context.addIssue({
        code: "custom",
        path: ["color"],
        message: "Choose a color from this group.",
      });
    }
  });

type Input = z.input<typeof schema>;

type OptionsResult =
  | { group: string; attempt: number; status: "ready"; options: readonly FieldOption[] }
  | { group: string; attempt: number; status: "error"; message: string };

// Local delays intentionally differ so older requests may finish last.
async function loadOptions(group: string, attempt: number) {
  await new Promise((resolve) => setTimeout(resolve, group === "warm" ? 1200 : 300));
  if (group === "contrast" && attempt === 0) throw new Error("Simulated request failure");
  return optionsByGroup[group] ?? [];
}

function DependentFields() {
  const { control, setValue, clearErrors } = useFormContext<Input>();
  const group = useWatch({ control, name: "group" });
  const pending = useFormKitPending();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<OptionsResult | null>(null);

  useEffect(() => {
    if (!group) return;
    let active = true;

    void loadOptions(group, attempt).then(
      (options) => {
        if (active) setResult({ group, attempt, status: "ready", options });
      },
      () => {
        if (active)
          setResult({ group, attempt, status: "error", message: "Could not load colors. Retry." });
      },
    );

    // Ignore a late response after selection changes or this section unmounts.
    return () => {
      active = false;
    };
  }, [group, attempt]);

  const current = result?.group === group && result.attempt === attempt ? result : null;
  const loading = Boolean(group) && !current;
  const ready = current?.status === "ready";

  return (
    <>
      <PreviewFormContent>
        <FieldKit>
          <FormKit.Field
            control={control}
            name="group"
            render={({ field, fieldState }) => (
              <SelectField
                label="Palette group"
                name={field.name}
                value={field.value}
                onValueChange={(next) => {
                  if (next === field.value) return;
                  field.onChange(next);
                  setValue("color", null, { shouldDirty: true });
                  clearErrors("color");
                  setResult(null);
                  setAttempt(0);
                }}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
                options={groups}
                disabled={pending}
                required
              />
            )}
          />
          <FormKit.Field
            control={control}
            name="color"
            render={({ field, fieldState }) => (
              <SelectField
                label="Color"
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
                options={ready ? current.options : []}
                {...(current?.status === "error" ? { optionsError: current.message } : {})}
                placeholder={group ? "Choose a color…" : "Choose a group first"}
                loading={loading}
                disabled={pending || !ready}
                required
              />
            )}
          />
          <p role="status" className="text-xs text-muted-foreground">
            {!group
              ? "Waiting for a group."
              : loading
                ? "Loading colors…"
                : ready
                  ? "Colors ready."
                  : "Loading failed."}
          </p>
          {current?.status === "error" ? (
            <Button
              type="button"
              variant="outline"
              className="w-fit"
              disabled={pending}
              onClick={() => {
                setResult(null);
                setAttempt((value) => value + 1);
              }}
            >
              Retry loading colors
            </Button>
          ) : null}
        </FieldKit>
      </PreviewFormContent>
      <PreviewFormFooter className="flex flex-wrap justify-end gap-2">
        <FormKit.Reset
          onClick={() => {
            setResult(null);
            setAttempt(0);
          }}
        />
        <FormKit.Submit disabled={!ready}>Save palette</FormKit.Submit>
      </PreviewFormFooter>
    </>
  );
}

export function DependentPaletteForm() {
  const [submitted, setSubmitted] = useState<Input | null>(null);
  return (
    <div className="space-y-4">
      <FormKit
        schema={schema}
        defaultValues={{ group: null, color: null }}
        className="space-y-4 [&>[data-slot=form-kit-error]]:mx-(--card-spacing)"
        onSubmit={setSubmitted}
      >
        <DependentFields />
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

export function FormDependentOptionsPreview() {
  return (
    <DocsPreview
      contentLayout="form"
      registryItems={["form-kit", "field-select"]}
      consumerAliases
      sourceHref="/examples/form-dependent-options.tsx.txt"
      title="Async dependent palette options"
      filename="dependent-options.tsx"
      code={`"use client";

import { FieldKit } from "@/src/features/field-kit/field-kit";
import { SelectField, type SelectFieldProps } from "@/src/features/field-kit/fields/field-select";
import { FormKit, useFormContext, useFormKitPending, useWatch } from "@/src/features/form-kit";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { z } from "zod";

type FieldOption = SelectFieldProps["options"][number];

const groups = [
  { value: "warm", label: "Warm colors" },
  { value: "cool", label: "Cool colors" },
  { value: "contrast", label: "High contrast (first request fails)" },
] as const;

const optionsByGroup: Record<string, readonly FieldOption[]> = {
  warm: [
    { value: "amber", label: "Amber" },
    { value: "coral", label: "Coral" },
  ],
  cool: [
    { value: "teal", label: "Teal" },
    { value: "indigo", label: "Indigo" },
  ],
  contrast: [
    { value: "black", label: "Black" },
    { value: "white", label: "White" },
  ],
};

const schema = z
  .object({
    group: z.string().nullable(),
    color: z.string().nullable(),
  })
  .superRefine(({ group, color }, context) => {
    const options =
      group && Object.hasOwn(optionsByGroup, group) ? optionsByGroup[group] : undefined;
    if (!options) {
      context.addIssue({ code: "custom", path: ["group"], message: "Choose a palette group." });
    }
    if (!options?.some((option) => option.value === color)) {
      context.addIssue({
        code: "custom",
        path: ["color"],
        message: "Choose a color from this group.",
      });
    }
  });

type Input = z.input<typeof schema>;

type OptionsResult =
  | { group: string; attempt: number; status: "ready"; options: readonly FieldOption[] }
  | { group: string; attempt: number; status: "error"; message: string };

// Local delays intentionally differ so older requests may finish last.
async function loadOptions(group: string, attempt: number) {
  await new Promise((resolve) => setTimeout(resolve, group === "warm" ? 1200 : 300));
  if (group === "contrast" && attempt === 0) throw new Error("Simulated request failure");
  return optionsByGroup[group] ?? [];
}

function DependentFields() {
  const { control, setValue, clearErrors } = useFormContext<Input>();
  const group = useWatch({ control, name: "group" });
  const pending = useFormKitPending();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<OptionsResult | null>(null);

  useEffect(() => {
    if (!group) return;
    let active = true;

    void loadOptions(group, attempt).then(
      (options) => {
        if (active) setResult({ group, attempt, status: "ready", options });
      },
      () => {
        if (active)
          setResult({ group, attempt, status: "error", message: "Could not load colors. Retry." });
      },
    );

    // Ignore a late response after selection changes or this section unmounts.
    return () => {
      active = false;
    };
  }, [group, attempt]);

  const current = result?.group === group && result.attempt === attempt ? result : null;
  const loading = Boolean(group) && !current;
  const ready = current?.status === "ready";

  return (
    <>
      <FieldKit>
        <FormKit.Field
          control={control}
          name="group"
          render={({ field, fieldState }) => (
            <SelectField
              label="Palette group"
              name={field.name}
              value={field.value}
              onValueChange={(next) => {
                if (next === field.value) return;
                field.onChange(next);
                setValue("color", null, { shouldDirty: true });
                clearErrors("color");
                setResult(null);
                setAttempt(0);
              }}
              onBlur={field.onBlur}
              ref={field.ref}
              error={fieldState.error?.message}
              options={groups}
              disabled={pending}
              required
            />
          )}
        />
        <FormKit.Field
          control={control}
          name="color"
          render={({ field, fieldState }) => (
            <SelectField
              label="Color"
              name={field.name}
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              ref={field.ref}
              error={fieldState.error?.message}
              options={ready ? current.options : []}
              {...(current?.status === "error" ? { optionsError: current.message } : {})}
              placeholder={group ? "Choose a color…" : "Choose a group first"}
              loading={loading}
              disabled={pending || !ready}
              required
            />
          )}
        />
        <p role="status" className="text-xs text-muted-foreground">
          {!group
            ? "Waiting for a group."
            : loading
              ? "Loading colors…"
              : ready
                ? "Colors ready."
                : "Loading failed."}
        </p>
        {current?.status === "error" ? (
          <Button
            type="button"
            variant="outline"
            className="w-fit"
            disabled={pending}
            onClick={() => {
              setResult(null);
              setAttempt((value) => value + 1);
            }}
          >
            Retry loading colors
          </Button>
        ) : null}
      </FieldKit>
      <FormKit.Actions className="flex flex-wrap justify-end gap-2">
        <FormKit.Reset
          onClick={() => {
            setResult(null);
            setAttempt(0);
          }}
        />
        <FormKit.Submit disabled={!ready}>Save palette</FormKit.Submit>
      </FormKit.Actions>
    </>
  );
}

export function DependentPaletteForm() {
  const [submitted, setSubmitted] = useState<Input | null>(null);
  return (
    <div className="space-y-4">
      <FormKit
        schema={schema}
        defaultValues={{ group: null, color: null }}
        className="space-y-4"
        onSubmit={setSubmitted}
      >
        <DependentFields />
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
      <DependentPaletteForm />
    </DocsPreview>
  );
}
