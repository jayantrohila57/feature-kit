"use client";

import { TextareaField } from "@features/field-kit";
import { FormKit } from "@features/form-kit";
import {
  ConfiguredForm,
  type FormFieldDefinition,
  parseFormConfig,
} from "@features/form-kit/config";
import { Button } from "@packages/ui/components/button";
import { useState } from "react";
import { z } from "zod";
import { DocsPreview } from "./preview.panel";

const schema = z.object({
  label: z.string().trim().min(2, "Enter at least two characters."),
  scale: z
    .number()
    .min(80)
    .max(120)
    .nullable()
    .refine((value) => value !== null, "Choose a scale."),
  hints: z.boolean(),
  note: z.string().max(100),
});

type Input = z.input<typeof schema>;

const fields = [
  { type: "text", name: "label", label: "View label", required: true },
  { type: "number", name: "scale", label: "Text scale", min: 80, max: 120, step: 5 },
  { type: "checkbox", name: "hints", label: "Show hints" },
] as const satisfies readonly FormFieldDefinition<Input>[];

const transported = JSON.stringify([
  { ...fields[0], label: "Display label" },
  fields[2],
  fields[1],
]);

export function ConfiguredPreferences() {
  const [activeFields, setActiveFields] = useState<readonly FormFieldDefinition<Input>[]>(fields);
  const [status, setStatus] = useState("");
  const [submitted, setSubmitted] = useState<Input | null>(null);

  function loadDefinition(raw: string) {
    try {
      const approved = parseFormConfig<Input>(JSON.parse(raw), fields);
      setActiveFields(approved);
      setStatus("Configuration accepted. Existing values are retained.");
    } catch {
      setStatus("Rejected: unknown or incompatible field configuration.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => loadDefinition(transported)}>
          Apply JSON layout
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            loadDefinition(JSON.stringify([{ type: "text", name: "unknown", label: "Unknown" }]))
          }
        >
          Try invalid JSON field
        </Button>
      </div>
      {status ? (
        <p role="status" className="text-xs text-muted-foreground">
          {status}
        </p>
      ) : null}
      <ConfiguredForm
        fields={activeFields}
        schema={schema}
        defaultValues={{ label: "", scale: 100, hints: false, note: "" }}
        className="space-y-4"
        onSubmit={setSubmitted}
      >
        {({ control }) => (
          <>
            {/* Direct JSX remains available for custom or exceptional controls. */}
            <FormKit.Field
              control={control}
              name="note"
              render={({ field, fieldState }) => (
                <TextareaField
                  label="Optional note (direct JSX)"
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  error={fieldState.error?.message}
                  maxLength={100}
                />
              )}
            />
            <FormKit.Actions className="flex flex-wrap justify-end gap-2">
              <FormKit.Reset onClick={() => setSubmitted(null)} />
              <FormKit.Submit>Save preferences</FormKit.Submit>
            </FormKit.Actions>
          </>
        )}
      </ConfiguredForm>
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
}

export function FormConfigPreview() {
  return (
    <DocsPreview
      registryItems={["form-kit-config", "field-kit-config"]}
      sourceHref="/examples/form-config.tsx.txt"
      title="Typed configuration and direct JSX"
      filename="configured-preferences.tsx"
      code={`"use client";

import { TextareaField } from "@/src/features/field-kit";
import { FormKit } from "@/src/features/form-kit";
import { ConfiguredForm, type FormFieldDefinition, parseFormConfig } from "@/src/features/form-kit/config";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { z } from "zod";

const schema = z.object({
  label: z.string().trim().min(2, "Enter at least two characters."),
  scale: z.number().min(80).max(120).nullable().refine((value) => value !== null, "Choose a scale."),
  hints: z.boolean(),
  note: z.string().max(100),
});

type Input = z.input<typeof schema>;

const fields = [
  { type: "text", name: "label", label: "View label", required: true },
  { type: "number", name: "scale", label: "Text scale", min: 80, max: 120, step: 5 },
  { type: "checkbox", name: "hints", label: "Show hints" },
] as const satisfies readonly FormFieldDefinition<Input>[];

const transported = JSON.stringify([
  { ...fields[0], label: "Display label" },
  fields[2],
  fields[1],
]);

export function ConfiguredPreferences() {
  const [activeFields, setActiveFields] = useState<readonly FormFieldDefinition<Input>[]>(fields);
  const [status, setStatus] = useState("");
  const [submitted, setSubmitted] = useState<Input | null>(null);

  function loadDefinition(raw: string) {
    try {
      const approved = parseFormConfig<Input>(JSON.parse(raw), fields);
      setActiveFields(approved);
      setStatus("Configuration accepted. Existing values are retained.");
    } catch {
      setStatus("Rejected: unknown or incompatible field configuration.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => loadDefinition(transported)}>
          Apply JSON layout
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => loadDefinition(JSON.stringify([{ type: "text", name: "unknown", label: "Unknown" }]))}
        >
          Try invalid JSON field
        </Button>
      </div>
      {status ? <p role="status" className="text-xs text-muted-foreground">{status}</p> : null}
      <ConfiguredForm
        fields={activeFields}
        schema={schema}
        defaultValues={{ label: "", scale: 100, hints: false, note: "" }}
        className="space-y-4"
        onSubmit={setSubmitted}
      >
        {({ control }) => (
          <>
            {/* Direct JSX remains available for custom or exceptional controls. */}
            <FormKit.Field
              control={control}
              name="note"
              render={({ field, fieldState }) => (
                <TextareaField
                  label="Optional note (direct JSX)"
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  error={fieldState.error?.message}
                  maxLength={100}
                />
              )}
            />
            <FormKit.Actions className="flex flex-wrap justify-end gap-2">
              <FormKit.Reset onClick={() => setSubmitted(null)} />
              <FormKit.Submit>Save preferences</FormKit.Submit>
            </FormKit.Actions>
          </>
        )}
      </ConfiguredForm>
      {submitted ? (
        <output aria-live="polite" className="block whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs">
          {JSON.stringify(submitted, null, 2)}
        </output>
      ) : null}
    </div>
  );
}`}
    >
      <ConfiguredPreferences />
    </DocsPreview>
  );
}
