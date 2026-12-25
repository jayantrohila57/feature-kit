"use client";

import { FieldKit } from "@features/field-kit/core";
import { CheckboxField } from "@features/field-kit/fields/checkbox";
import { RadioField } from "@features/field-kit/fields/radio";
import { TextField } from "@features/field-kit/fields/text";
import { FormKit } from "@features/form-kit";
import {
  FormBody,
  FormFooter,
  FormHeader,
  FormSection,
  FormShell,
} from "@features/form-kit/layout";
import { useState } from "react";
import { z } from "zod";
import { DocsPreview } from "./preview.panel";

const schema = z.object({
  label: z.string().trim().min(2, "Enter a display label."),
  density: z.enum(["compact", "comfortable"]),
  hints: z.boolean(),
});

type Input = z.input<typeof schema>;

export function ReadingViewForm({ heading = "h2" }: { heading?: "h2" | "h3" } = {}) {
  const sectionHeading = heading === "h3" ? "h4" : "h3";
  const [submitted, setSubmitted] = useState<Input | null>(null);

  return (
    <div className="space-y-4">
      <FormKit
        schema={schema}
        defaultValues={{ label: "", density: "comfortable", hints: true }}
        onSubmit={setSubmitted}
      >
        {({ control }) => (
          <FormShell>
            <FormHeader
              heading={heading}
              title="Reading view"
              description="Choose the label and display preferences."
            />
            <FormBody>
              <FormSection
                heading={sectionHeading}
                title="Content"
                description="A name that describes this view."
              >
                <FieldKit>
                  <FormKit.Field
                    control={control}
                    name="label"
                    render={({ field, fieldState }) => (
                      <TextField
                        label="View label"
                        name={field.name}
                        value={field.value}
                        onValueChange={field.onChange}
                        onBlur={field.onBlur}
                        ref={field.ref}
                        error={fieldState.error?.message}
                        required
                      />
                    )}
                  />
                </FieldKit>
              </FormSection>
              <FormSection
                heading={sectionHeading}
                title="Display"
                description="How the view should feel."
              >
                <FieldKit>
                  <FormKit.Field
                    control={control}
                    name="density"
                    render={({ field, fieldState }) => (
                      <RadioField
                        label="Density"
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
                      />
                    )}
                  />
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
                      />
                    )}
                  />
                </FieldKit>
              </FormSection>
            </FormBody>
            <FormFooter className="border-t pt-3">
              <FormKit.Reset onClick={() => setSubmitted(null)} />
              <FormKit.Submit>Save preferences</FormKit.Submit>
            </FormFooter>
          </FormShell>
        )}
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
}

export function FormLayoutPreview() {
  return (
    <DocsPreview
      registryItems={["form-kit", "form-kit-layout", "field-text", "field-radio", "field-checkbox"]}
      consumerAliases
      sourceHref="/examples/form-layout.tsx.txt"
      title="Sectioned reading-view form"
      filename="reading-view.tsx"
      code={`"use client";

import { CheckboxField } from "@/src/features/field-kit/fields/field-checkbox";
import { FieldKit } from "@/src/features/field-kit/field-kit";
import { RadioField } from "@/src/features/field-kit/fields/field-radio";
import { TextField } from "@/src/features/field-kit/fields/field-text";
import { FormKit } from "@/src/features/form-kit";
import { FormShell, FormHeader, FormBody, FormSection, FormFooter } from "@/src/features/form-kit/form-layout";
import { useState } from "react";
import { z } from "zod";

const schema = z.object({
  label: z.string().trim().min(2, "Enter a display label."),
  density: z.enum(["compact", "comfortable"]),
  hints: z.boolean(),
});

type Input = z.input<typeof schema>;

export function ReadingViewForm({ heading = "h2" }: { heading?: "h2" | "h3" } = {}) {
  const sectionHeading = heading === "h3" ? "h4" : "h3";
  const [submitted, setSubmitted] = useState<Input | null>(null);

  return (
    <div className="space-y-4">
      <FormKit
        schema={schema}
        defaultValues={{ label: "", density: "comfortable", hints: true }}
        onSubmit={setSubmitted}
      >
        {({ control }) => (
          <FormShell>
            <FormHeader heading={heading} title="Reading view" description="Choose the label and display preferences." />
            <FormBody>
              <FormSection heading={sectionHeading} title="Content" description="A name that describes this view.">
                <FieldKit>
                  <FormKit.Field
                    control={control}
                    name="label"
                    render={({ field, fieldState }) => (
                      <TextField
                        label="View label"
                        name={field.name}
                        value={field.value}
                        onValueChange={field.onChange}
                        onBlur={field.onBlur}
                        ref={field.ref}
                        error={fieldState.error?.message}
                        required
                      />
                    )}
                  />
                </FieldKit>
              </FormSection>
              <FormSection heading={sectionHeading} title="Display" description="How the view should feel.">
                <FieldKit>
                  <FormKit.Field
                    control={control}
                    name="density"
                    render={({ field, fieldState }) => (
                      <RadioField
                        label="Density"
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
                      />
                    )}
                  />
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
                      />
                    )}
                  />
                </FieldKit>
              </FormSection>
            </FormBody>
            <FormFooter className="border-t pt-3">
              <FormKit.Reset onClick={() => setSubmitted(null)} />
              <FormKit.Submit>Save preferences</FormKit.Submit>
            </FormFooter>
          </FormShell>
        )}
      </FormKit>
      {submitted ? (
        <output aria-live="polite" className="block whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs">
          {JSON.stringify(submitted, null, 2)}
        </output>
      ) : null}
    </div>
  );
}`}
    >
      <ReadingViewForm heading="h3" />
    </DocsPreview>
  );
}
