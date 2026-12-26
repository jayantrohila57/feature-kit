"use client";

import {
  CheckboxField,
  CheckboxGroupField,
  CodeField,
  DateRangeField,
  DateTimeField,
  DecimalField,
  NumberField,
  parseDecimalInput,
  QuarterField,
  RadioField,
  RangeField,
  SearchableMultiSelectField,
  SearchableSelectField,
  SegmentedField,
  SelectField,
  SwitchField,
  TextareaField,
  TextField,
  ToggleGroupField,
} from "@features/field-kit";
import {
  type FieldValues,
  FormKit,
  type FormKitProps,
  type UseFormReturn,
} from "@features/form-kit";
import { type ReactNode, useState } from "react";
import { z } from "zod";
import { PreviewFormContent, PreviewFormFooter } from "./preview.form-card";
import { DocsPreview } from "./preview.panel";

// One shared form shell for every family. The individual controllers render existing Field Kit controls.
function FormFieldExample<TInput extends FieldValues, TOutput extends FieldValues>({
  schema,
  defaultValues,
  renderField,
}: {
  schema: FormKitProps<TInput, TOutput>["schema"];
  defaultValues: NoInfer<FormKitProps<TInput, TOutput>["defaultValues"]>;
  renderField: (form: UseFormReturn<TInput, unknown, TOutput>) => ReactNode;
}) {
  const [result, setResult] = useState<TOutput | null>(null);
  return (
    <div className="mx-auto w-full min-w-0 max-w-sm space-y-3">
      <FormKit<TInput, TOutput>
        schema={schema}
        defaultValues={defaultValues}
        onSubmit={setResult}
        className="space-y-3 [&>[data-slot=form-kit-error]]:mx-(--card-spacing)"
      >
        {(form) => (
          <>
            <PreviewFormContent>{renderField(form)}</PreviewFormContent>
            <PreviewFormFooter className="flex flex-wrap justify-end gap-2">
              <FormKit.Reset onClick={() => setResult(null)} />
              <FormKit.Submit>Submit</FormKit.Submit>
            </PreviewFormFooter>
          </>
        )}
      </FormKit>
      {result ? (
        <PreviewFormContent>
          <output
            aria-live="polite"
            className="block min-w-0 break-all whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
          >
            {JSON.stringify(result, null, 2)}
          </output>
        </PreviewFormContent>
      ) : null}
    </div>
  );
}

const examples = {
  text: {
    title: "Text in a form",
    item: "field-text",
    code: `"use client";

import { TextField } from "@/src/features/field-kit/fields/field-text";
import { FormKit } from "@/src/features/form-kit";
import { useState } from "react";
import { z } from "zod";

const schema = z.object({ value: z.string().trim().pipe(z.email("Enter a valid email address.")) });
const defaultValues: z.input<typeof schema> = { value: "" };

type Output = z.output<typeof schema>;

export function Example() {
  const [result, setResult] = useState<Output | null>(null);
  return (
    <div className="mx-auto w-full min-w-0 max-w-sm space-y-3">
      <FormKit schema={schema} defaultValues={defaultValues} onSubmit={setResult} className="space-y-3">
        {({ control, formState }) => (
          <>
            <FormKit.Field
    control={control}
    name="value"
    render={({ field, fieldState }) => (
      <TextField
        type="email" autoComplete="email" placeholder="person@example.com" required
        label="Email address"
        name={field.name}
        value={field.value}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        ref={field.ref}
        error={fieldState.error?.message}
        disabled={formState.isSubmitting}
      />
    )}
  />
            <FormKit.Actions className="flex flex-wrap justify-end gap-2">
          <FormKit.Reset onClick={() => setResult(null)} />
          <FormKit.Submit>Submit</FormKit.Submit>
        </FormKit.Actions>
          </>
        )}
      </FormKit>
      {result ? (
        <output
          aria-live="polite"
          className="block min-w-0 break-all whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
        >
          {JSON.stringify(result, null, 2)}
        </output>
      ) : null}
    </div>
  );
}`,
    Example: () => (
      <FormFieldExample
        schema={z.object({
          value: z.string().trim().pipe(z.email("Enter a valid email address.")),
        })}
        defaultValues={{ value: "" }}
        renderField={({ control, formState }) => (
          <FormKit.Field
            control={control}
            name="value"
            render={({ field, fieldState }) => (
              <TextField
                type="email"
                autoComplete="email"
                placeholder="person@example.com"
                required
                label="Email address"
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
                disabled={formState.isSubmitting}
              />
            )}
          />
        )}
      />
    ),
  },
  number: {
    title: "Number in a form",
    item: "field-number",
    code: `"use client";

import { NumberField } from "@/src/features/field-kit/fields/field-number";
import { FormKit } from "@/src/features/form-kit";
import { useState } from "react";
import { z } from "zod";

const schema = z.object({ value: z.number().int().min(1).max(10).nullable().transform((value, context) => {
  if (value === null) {
    context.addIssue({ code: "custom", message: "Enter a repeat count." });
    return z.NEVER;
  }
  return value;
}) });
const defaultValues: z.input<typeof schema> = { value: null };

type Output = z.output<typeof schema>;

export function Example() {
  const [result, setResult] = useState<Output | null>(null);
  return (
    <div className="mx-auto w-full min-w-0 max-w-sm space-y-3">
      <FormKit schema={schema} defaultValues={defaultValues} onSubmit={setResult} className="space-y-3">
        {({ control, formState }) => (
          <>
            <FormKit.Field
    control={control}
    name="value"
    render={({ field, fieldState }) => (
      <NumberField
        min={1} max={10} step={1} required
        label="Repeat count"
        name={field.name}
        value={field.value}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        ref={field.ref}
        error={fieldState.error?.message}
        disabled={formState.isSubmitting}
      />
    )}
  />
            <FormKit.Actions className="flex flex-wrap justify-end gap-2">
          <FormKit.Reset onClick={() => setResult(null)} />
          <FormKit.Submit>Submit</FormKit.Submit>
        </FormKit.Actions>
          </>
        )}
      </FormKit>
      {result ? (
        <output
          aria-live="polite"
          className="block min-w-0 break-all whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
        >
          {JSON.stringify(result, null, 2)}
        </output>
      ) : null}
    </div>
  );
}`,
    Example: () => (
      <FormFieldExample
        schema={z.object({
          value: z
            .number()
            .int()
            .min(1)
            .max(10)
            .nullable()
            .transform((value, context) => {
              if (value === null) {
                context.addIssue({ code: "custom", message: "Enter a repeat count." });
                return z.NEVER;
              }
              return value;
            }),
        })}
        defaultValues={{ value: null }}
        renderField={({ control, formState }) => (
          <FormKit.Field
            control={control}
            name="value"
            render={({ field, fieldState }) => (
              <NumberField
                min={1}
                max={10}
                step={1}
                required
                label="Repeat count"
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
                disabled={formState.isSubmitting}
              />
            )}
          />
        )}
      />
    ),
  },
  textarea: {
    title: "Textarea in a form",
    item: "field-textarea",
    code: `"use client";

import { TextareaField } from "@/src/features/field-kit/fields/field-textarea";
import { FormKit } from "@/src/features/form-kit";
import { useState } from "react";
import { z } from "zod";

const schema = z.object({ value: z.string().trim().min(3, "Enter at least three characters.").max(80, "Use at most 80 characters.") });
const defaultValues: z.input<typeof schema> = { value: "" };

type Output = z.output<typeof schema>;

export function Example() {
  const [result, setResult] = useState<Output | null>(null);
  return (
    <div className="mx-auto w-full min-w-0 max-w-sm space-y-3">
      <FormKit schema={schema} defaultValues={defaultValues} onSubmit={setResult} className="space-y-3">
        {({ control, formState }) => (
          <>
            <FormKit.Field
    control={control}
    name="value"
    render={({ field, fieldState }) => (
      <TextareaField
        rows={3} maxLength={80} placeholder="Write a note…" required
        label="Short note"
        name={field.name}
        value={field.value}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        ref={field.ref}
        error={fieldState.error?.message}
        disabled={formState.isSubmitting}
      />
    )}
  />
            <FormKit.Actions className="flex flex-wrap justify-end gap-2">
          <FormKit.Reset onClick={() => setResult(null)} />
          <FormKit.Submit>Submit</FormKit.Submit>
        </FormKit.Actions>
          </>
        )}
      </FormKit>
      {result ? (
        <output
          aria-live="polite"
          className="block min-w-0 break-all whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
        >
          {JSON.stringify(result, null, 2)}
        </output>
      ) : null}
    </div>
  );
}`,
    Example: () => (
      <FormFieldExample
        schema={z.object({
          value: z
            .string()
            .trim()
            .min(3, "Enter at least three characters.")
            .max(80, "Use at most 80 characters."),
        })}
        defaultValues={{ value: "" }}
        renderField={({ control, formState }) => (
          <FormKit.Field
            control={control}
            name="value"
            render={({ field, fieldState }) => (
              <TextareaField
                rows={3}
                maxLength={80}
                placeholder="Write a note…"
                required
                label="Short note"
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
                disabled={formState.isSubmitting}
              />
            )}
          />
        )}
      />
    ),
  },
  checkbox: {
    title: "Checkbox in a form",
    item: "field-checkbox",
    code: `"use client";

import { CheckboxField } from "@/src/features/field-kit/fields/field-checkbox";
import { FormKit } from "@/src/features/form-kit";
import { useState } from "react";
import { z } from "zod";

const schema = z.object({ value: z.boolean().refine((value) => value, "Confirm before continuing.") });
const defaultValues: z.input<typeof schema> = { value: false };

type Output = z.output<typeof schema>;

export function Example() {
  const [result, setResult] = useState<Output | null>(null);
  return (
    <div className="mx-auto w-full min-w-0 max-w-sm space-y-3">
      <FormKit schema={schema} defaultValues={defaultValues} onSubmit={setResult} className="space-y-3">
        {({ control, formState }) => (
          <>
            <FormKit.Field
    control={control}
    name="value"
    render={({ field, fieldState }) => (
      <CheckboxField
        required description="This example explicitly requires confirmation."
        label="Confirm the sample"
        name={field.name}
        value={field.value}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        ref={field.ref}
        error={fieldState.error?.message}
        disabled={formState.isSubmitting}
      />
    )}
  />
            <FormKit.Actions className="flex flex-wrap justify-end gap-2">
          <FormKit.Reset onClick={() => setResult(null)} />
          <FormKit.Submit>Submit</FormKit.Submit>
        </FormKit.Actions>
          </>
        )}
      </FormKit>
      {result ? (
        <output
          aria-live="polite"
          className="block min-w-0 break-all whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
        >
          {JSON.stringify(result, null, 2)}
        </output>
      ) : null}
    </div>
  );
}`,
    Example: () => (
      <FormFieldExample
        schema={z.object({
          value: z.boolean().refine((value) => value, "Confirm before continuing."),
        })}
        defaultValues={{ value: false }}
        renderField={({ control, formState }) => (
          <FormKit.Field
            control={control}
            name="value"
            render={({ field, fieldState }) => (
              <CheckboxField
                required
                description="This example explicitly requires confirmation."
                label="Confirm the sample"
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
                disabled={formState.isSubmitting}
              />
            )}
          />
        )}
      />
    ),
  },
  switch: {
    title: "Switch in a form",
    item: "field-switch",
    code: `"use client";

import { SwitchField } from "@/src/features/field-kit/fields/field-switch";
import { FormKit } from "@/src/features/form-kit";
import { useState } from "react";
import { z } from "zod";

const schema = z.object({ value: z.boolean() });
const defaultValues: z.input<typeof schema> = { value: false };

type Output = z.output<typeof schema>;

export function Example() {
  const [result, setResult] = useState<Output | null>(null);
  return (
    <div className="mx-auto w-full min-w-0 max-w-sm space-y-3">
      <FormKit schema={schema} defaultValues={defaultValues} onSubmit={setResult} className="space-y-3">
        {({ control, formState }) => (
          <>
            <FormKit.Field
    control={control}
    name="value"
    render={({ field, fieldState }) => (
      <SwitchField
        description="Either on or off is valid."
        label="Show hints"
        name={field.name}
        value={field.value}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        ref={field.ref}
        error={fieldState.error?.message}
        disabled={formState.isSubmitting}
      />
    )}
  />
            <FormKit.Actions className="flex flex-wrap justify-end gap-2">
          <FormKit.Reset onClick={() => setResult(null)} />
          <FormKit.Submit>Submit</FormKit.Submit>
        </FormKit.Actions>
          </>
        )}
      </FormKit>
      {result ? (
        <output
          aria-live="polite"
          className="block min-w-0 break-all whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
        >
          {JSON.stringify(result, null, 2)}
        </output>
      ) : null}
    </div>
  );
}`,
    Example: () => (
      <FormFieldExample
        schema={z.object({ value: z.boolean() })}
        defaultValues={{ value: false }}
        renderField={({ control, formState }) => (
          <FormKit.Field
            control={control}
            name="value"
            render={({ field, fieldState }) => (
              <SwitchField
                description="Either on or off is valid."
                label="Show hints"
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
                disabled={formState.isSubmitting}
              />
            )}
          />
        )}
      />
    ),
  },
  select: {
    title: "Select in a form",
    item: "field-select",
    code: `"use client";

import { SelectField } from "@/src/features/field-kit/fields/field-select";
import { FormKit } from "@/src/features/form-kit";
import { useState } from "react";
import { z } from "zod";

const schema = z.object({ value: z.enum(["warm", "cool"]).nullable().refine((value) => value !== null, "Choose a color temperature.") });
const defaultValues: z.input<typeof schema> = { value: null };

type Output = z.output<typeof schema>;

export function Example() {
  const [result, setResult] = useState<Output | null>(null);
  return (
    <div className="mx-auto w-full min-w-0 max-w-sm space-y-3">
      <FormKit schema={schema} defaultValues={defaultValues} onSubmit={setResult} className="space-y-3">
        {({ control, formState }) => (
          <>
            <FormKit.Field
    control={control}
    name="value"
    render={({ field, fieldState }) => (
      <SelectField
        options={[{ value: "warm", label: "Warm" }, { value: "cool", label: "Cool" }]} required
        label="Color temperature"
        name={field.name}
        value={field.value}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        ref={field.ref}
        error={fieldState.error?.message}
        disabled={formState.isSubmitting}
      />
    )}
  />
            <FormKit.Actions className="flex flex-wrap justify-end gap-2">
          <FormKit.Reset onClick={() => setResult(null)} />
          <FormKit.Submit>Submit</FormKit.Submit>
        </FormKit.Actions>
          </>
        )}
      </FormKit>
      {result ? (
        <output
          aria-live="polite"
          className="block min-w-0 break-all whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
        >
          {JSON.stringify(result, null, 2)}
        </output>
      ) : null}
    </div>
  );
}`,
    Example: () => (
      <FormFieldExample
        schema={z.object({
          value: z
            .enum(["warm", "cool"])
            .nullable()
            .refine((value) => value !== null, "Choose a color temperature."),
        })}
        defaultValues={{ value: null }}
        renderField={({ control, formState }) => (
          <FormKit.Field
            control={control}
            name="value"
            render={({ field, fieldState }) => (
              <SelectField
                options={[
                  { value: "warm", label: "Warm" },
                  { value: "cool", label: "Cool" },
                ]}
                required
                label="Color temperature"
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
                disabled={formState.isSubmitting}
              />
            )}
          />
        )}
      />
    ),
  },
  radio: {
    title: "Radio group in a form",
    item: "field-radio",
    code: `"use client";

import { RadioField } from "@/src/features/field-kit/fields/field-radio";
import { FormKit } from "@/src/features/form-kit";
import { useState } from "react";
import { z } from "zod";

const schema = z.object({ value: z.enum(["start", "center", "end"]).nullable().refine((value) => value !== null, "Choose an alignment.") });
const defaultValues: z.input<typeof schema> = { value: null };

type Output = z.output<typeof schema>;

export function Example() {
  const [result, setResult] = useState<Output | null>(null);
  return (
    <div className="mx-auto w-full min-w-0 max-w-sm space-y-3">
      <FormKit schema={schema} defaultValues={defaultValues} onSubmit={setResult} className="space-y-3">
        {({ control, formState }) => (
          <>
            <FormKit.Field
    control={control}
    name="value"
    render={({ field, fieldState }) => (
      <RadioField
        options={[{ value: "start", label: "Start" }, { value: "center", label: "Center" }, { value: "end", label: "End" }]} required
        label="Text alignment"
        name={field.name}
        value={field.value}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        ref={field.ref}
        error={fieldState.error?.message}
        disabled={formState.isSubmitting}
      />
    )}
  />
            <FormKit.Actions className="flex flex-wrap justify-end gap-2">
          <FormKit.Reset onClick={() => setResult(null)} />
          <FormKit.Submit>Submit</FormKit.Submit>
        </FormKit.Actions>
          </>
        )}
      </FormKit>
      {result ? (
        <output
          aria-live="polite"
          className="block min-w-0 break-all whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
        >
          {JSON.stringify(result, null, 2)}
        </output>
      ) : null}
    </div>
  );
}`,
    Example: () => (
      <FormFieldExample
        schema={z.object({
          value: z
            .enum(["start", "center", "end"])
            .nullable()
            .refine((value) => value !== null, "Choose an alignment."),
        })}
        defaultValues={{ value: null }}
        renderField={({ control, formState }) => (
          <FormKit.Field
            control={control}
            name="value"
            render={({ field, fieldState }) => (
              <RadioField
                options={[
                  { value: "start", label: "Start" },
                  { value: "center", label: "Center" },
                  { value: "end", label: "End" },
                ]}
                required
                label="Text alignment"
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
                disabled={formState.isSubmitting}
              />
            )}
          />
        )}
      />
    ),
  },
  "date-time": {
    title: "Date and time in a form",
    item: "field-date-time",
    code: `"use client";

import { DateTimeField } from "@/src/features/field-kit/fields/field-date-time";
import { FormKit } from "@/src/features/form-kit";
import { useState } from "react";
import { z } from "zod";

const schema = z.object({ value: z.iso.date().nullable().refine((value) => value !== null, "Choose a calendar date.") });
const defaultValues: z.input<typeof schema> = { value: null };

type Output = z.output<typeof schema>;

export function Example() {
  const [result, setResult] = useState<Output | null>(null);
  return (
    <div className="mx-auto w-full min-w-0 max-w-sm space-y-3">
      <FormKit schema={schema} defaultValues={defaultValues} onSubmit={setResult} className="space-y-3">
        {({ control, formState }) => (
          <>
            <FormKit.Field
    control={control}
    name="value"
    render={({ field, fieldState }) => (
      <DateTimeField
        type="date" required
        label="Calendar date"
        name={field.name}
        value={field.value}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        ref={field.ref}
        error={fieldState.error?.message}
        disabled={formState.isSubmitting}
      />
    )}
  />
            <FormKit.Actions className="flex flex-wrap justify-end gap-2">
          <FormKit.Reset onClick={() => setResult(null)} />
          <FormKit.Submit>Submit</FormKit.Submit>
        </FormKit.Actions>
          </>
        )}
      </FormKit>
      {result ? (
        <output
          aria-live="polite"
          className="block min-w-0 break-all whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
        >
          {JSON.stringify(result, null, 2)}
        </output>
      ) : null}
    </div>
  );
}`,
    Example: () => (
      <FormFieldExample
        schema={z.object({
          value: z.iso
            .date()
            .nullable()
            .refine((value) => value !== null, "Choose a calendar date."),
        })}
        defaultValues={{ value: null }}
        renderField={({ control, formState }) => (
          <FormKit.Field
            control={control}
            name="value"
            render={({ field, fieldState }) => (
              <DateTimeField
                type="date"
                required
                label="Calendar date"
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
                disabled={formState.isSubmitting}
              />
            )}
          />
        )}
      />
    ),
  },
  "checkbox-group": {
    title: "Checkbox group in a form",
    item: "field-checkbox-group",
    code: `"use client";

import { CheckboxGroupField } from "@/src/features/field-kit/fields/field-checkbox-group";
import { FormKit } from "@/src/features/form-kit";
import { useState } from "react";
import { z } from "zod";

const schema = z.object({ value: z.array(z.enum(["dots", "lines", "labels"])).min(1, "Choose at least one marker.").max(2, "Choose no more than two markers.") });
const defaultValues: z.input<typeof schema> = { value: [] };

type Output = z.output<typeof schema>;

export function Example() {
  const [result, setResult] = useState<Output | null>(null);
  return (
    <div className="mx-auto w-full min-w-0 max-w-sm space-y-3">
      <FormKit schema={schema} defaultValues={defaultValues} onSubmit={setResult} className="space-y-3">
        {({ control, formState }) => (
          <>
            <FormKit.Field
    control={control}
    name="value"
    render={({ field, fieldState }) => (
      <CheckboxGroupField
        options={[{ value: "dots", label: "Dots" }, { value: "lines", label: "Lines" }, { value: "labels", label: "Labels" }]} required
        label="Visible markers"
        name={field.name}
        value={field.value}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        ref={field.ref}
        error={fieldState.error?.message}
        disabled={formState.isSubmitting}
      />
    )}
  />
            <FormKit.Actions className="flex flex-wrap justify-end gap-2">
          <FormKit.Reset onClick={() => setResult(null)} />
          <FormKit.Submit>Submit</FormKit.Submit>
        </FormKit.Actions>
          </>
        )}
      </FormKit>
      {result ? (
        <output
          aria-live="polite"
          className="block min-w-0 break-all whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
        >
          {JSON.stringify(result, null, 2)}
        </output>
      ) : null}
    </div>
  );
}`,
    Example: () => (
      <FormFieldExample
        schema={z.object({
          value: z
            .array(z.enum(["dots", "lines", "labels"]))
            .min(1, "Choose at least one marker.")
            .max(2, "Choose no more than two markers."),
        })}
        defaultValues={{ value: [] }}
        renderField={({ control, formState }) => (
          <FormKit.Field
            control={control}
            name="value"
            render={({ field, fieldState }) => (
              <CheckboxGroupField
                options={[
                  { value: "dots", label: "Dots" },
                  { value: "lines", label: "Lines" },
                  { value: "labels", label: "Labels" },
                ]}
                required
                label="Visible markers"
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
                disabled={formState.isSubmitting}
              />
            )}
          />
        )}
      />
    ),
  },
  "date-range": {
    title: "Date range in a form",
    item: "field-date-range",
    code: `"use client";

import { DateRangeField } from "@/src/features/field-kit/fields/field-date-range";
import { FormKit } from "@/src/features/form-kit";
import { useState } from "react";
import { z } from "zod";

const schema = z.object({ value: z.object({ start: z.string().nullable(), end: z.string().nullable() }).superRefine(({ start, end }, context) => {
  if (!start || !end) {
    context.addIssue({ code: "custom", message: "Choose both dates." });
  } else if (!z.iso.date().safeParse(start).success || !z.iso.date().safeParse(end).success) {
    context.addIssue({ code: "custom", message: "Enter valid calendar dates." });
  } else if (start > end) {
    context.addIssue({ code: "custom", message: "End must not be before start." });
  }
}) });
const defaultValues: z.input<typeof schema> = { value: { start: null, end: null } };

type Output = z.output<typeof schema>;

export function Example() {
  const [result, setResult] = useState<Output | null>(null);
  return (
    <div className="mx-auto w-full min-w-0 max-w-sm space-y-3">
      <FormKit schema={schema} defaultValues={defaultValues} onSubmit={setResult} className="space-y-3">
        {({ control, formState }) => (
          <>
            <FormKit.Field
    control={control}
    name="value"
    render={({ field, fieldState }) => (
      <DateRangeField
        required
        label="Date interval"
        name={field.name}
        value={field.value}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        ref={field.ref}
        error={fieldState.error?.message}
        disabled={formState.isSubmitting}
      />
    )}
  />
            <FormKit.Actions className="flex flex-wrap justify-end gap-2">
          <FormKit.Reset onClick={() => setResult(null)} />
          <FormKit.Submit>Submit</FormKit.Submit>
        </FormKit.Actions>
          </>
        )}
      </FormKit>
      {result ? (
        <output
          aria-live="polite"
          className="block min-w-0 break-all whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
        >
          {JSON.stringify(result, null, 2)}
        </output>
      ) : null}
    </div>
  );
}`,
    Example: () => (
      <FormFieldExample
        schema={z.object({
          value: z
            .object({ start: z.string().nullable(), end: z.string().nullable() })
            .superRefine(({ start, end }, context) => {
              if (!start || !end) {
                context.addIssue({ code: "custom", message: "Choose both dates." });
              } else if (
                !z.iso.date().safeParse(start).success ||
                !z.iso.date().safeParse(end).success
              ) {
                context.addIssue({ code: "custom", message: "Enter valid calendar dates." });
              } else if (start > end) {
                context.addIssue({ code: "custom", message: "End must not be before start." });
              }
            }),
        })}
        defaultValues={{ value: { start: null, end: null } }}
        renderField={({ control, formState }) => (
          <FormKit.Field
            control={control}
            name="value"
            render={({ field, fieldState }) => (
              <DateRangeField
                required
                label="Date interval"
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
                disabled={formState.isSubmitting}
              />
            )}
          />
        )}
      />
    ),
  },
  quarter: {
    title: "Quarter in a form",
    item: "field-quarter",
    code: `"use client";

import { QuarterField } from "@/src/features/field-kit/fields/field-quarter";
import { FormKit } from "@/src/features/form-kit";
import { useState } from "react";
import { z } from "zod";

const schema = z.object({ value: z.object({ year: z.number().nullable(), quarter: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).nullable() }).superRefine(({ year, quarter }, context) => {
  if (year === null || !Number.isInteger(year) || year < 2020 || year > 2040 || quarter === null) {
    context.addIssue({ code: "custom", message: "Choose a year from 2020–2040 and a quarter." });
  }
}) });
const defaultValues: z.input<typeof schema> = { value: { year: null, quarter: null } };

type Output = z.output<typeof schema>;

export function Example() {
  const [result, setResult] = useState<Output | null>(null);
  return (
    <div className="mx-auto w-full min-w-0 max-w-sm space-y-3">
      <FormKit schema={schema} defaultValues={defaultValues} onSubmit={setResult} className="space-y-3">
        {({ control, formState }) => (
          <>
            <FormKit.Field
    control={control}
    name="value"
    render={({ field, fieldState }) => (
      <QuarterField
        minYear={2020} maxYear={2040} required
        label="Calendar quarter"
        name={field.name}
        value={field.value}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        ref={field.ref}
        error={fieldState.error?.message}
        disabled={formState.isSubmitting}
      />
    )}
  />
            <FormKit.Actions className="flex flex-wrap justify-end gap-2">
          <FormKit.Reset onClick={() => setResult(null)} />
          <FormKit.Submit>Submit</FormKit.Submit>
        </FormKit.Actions>
          </>
        )}
      </FormKit>
      {result ? (
        <output
          aria-live="polite"
          className="block min-w-0 break-all whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
        >
          {JSON.stringify(result, null, 2)}
        </output>
      ) : null}
    </div>
  );
}`,
    Example: () => (
      <FormFieldExample
        schema={z.object({
          value: z
            .object({
              year: z.number().nullable(),
              quarter: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).nullable(),
            })
            .superRefine(({ year, quarter }, context) => {
              if (
                year === null ||
                !Number.isInteger(year) ||
                year < 2020 ||
                year > 2040 ||
                quarter === null
              ) {
                context.addIssue({
                  code: "custom",
                  message: "Choose a year from 2020–2040 and a quarter.",
                });
              }
            }),
        })}
        defaultValues={{ value: { year: null, quarter: null } }}
        renderField={({ control, formState }) => (
          <FormKit.Field
            control={control}
            name="value"
            render={({ field, fieldState }) => (
              <QuarterField
                minYear={2020}
                maxYear={2040}
                required
                label="Calendar quarter"
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
                disabled={formState.isSubmitting}
              />
            )}
          />
        )}
      />
    ),
  },
  decimal: {
    title: "Decimal in a form",
    item: "field-decimal",
    code: `"use client";

import { DecimalField, parseDecimalInput } from "@/src/features/field-kit/fields/field-decimal";
import { FormKit } from "@/src/features/form-kit";
import { useState } from "react";
import { z } from "zod";

const schema = z.object({ value: z.string().transform((draft, context) => {
  const parsed = parseDecimalInput(draft, { locale: "de-DE", maxFractionDigits: 2, allowNegative: false });
  if (parsed.status !== "valid") {
    context.addIssue({ code: "custom", message: "Enter a nonnegative decimal with at most two fractional digits (e.g. 12,50)." });
    return z.NEVER;
  }
  return parsed.decimal;
}) });
const defaultValues: z.input<typeof schema> = { value: "" };

type Output = z.output<typeof schema>;

export function Example() {
  const [result, setResult] = useState<Output | null>(null);
  return (
    <div className="mx-auto w-full min-w-0 max-w-sm space-y-3">
      <FormKit schema={schema} defaultValues={defaultValues} onSubmit={setResult} className="space-y-3">
        {({ control, formState }) => (
          <>
            <FormKit.Field
    control={control}
    name="value"
    render={({ field, fieldState }) => (
      <DecimalField
        locale="de-DE" placeholder="12,50" required
        label="Exact decimal"
        name={field.name}
        value={field.value}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        ref={field.ref}
        error={fieldState.error?.message}
        disabled={formState.isSubmitting}
      />
    )}
  />
            <FormKit.Actions className="flex flex-wrap justify-end gap-2">
          <FormKit.Reset onClick={() => setResult(null)} />
          <FormKit.Submit>Submit</FormKit.Submit>
        </FormKit.Actions>
          </>
        )}
      </FormKit>
      {result ? (
        <output
          aria-live="polite"
          className="block min-w-0 break-all whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
        >
          {JSON.stringify(result, null, 2)}
        </output>
      ) : null}
    </div>
  );
}`,
    Example: () => (
      <FormFieldExample
        schema={z.object({
          value: z.string().transform((draft, context) => {
            const parsed = parseDecimalInput(draft, {
              locale: "de-DE",
              maxFractionDigits: 2,
              allowNegative: false,
            });
            if (parsed.status !== "valid") {
              context.addIssue({
                code: "custom",
                message:
                  "Enter a nonnegative decimal with at most two fractional digits (e.g. 12,50).",
              });
              return z.NEVER;
            }
            return parsed.decimal;
          }),
        })}
        defaultValues={{ value: "" }}
        renderField={({ control, formState }) => (
          <FormKit.Field
            control={control}
            name="value"
            render={({ field, fieldState }) => (
              <DecimalField
                locale="de-DE"
                placeholder="12,50"
                required
                label="Exact decimal"
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
                disabled={formState.isSubmitting}
              />
            )}
          />
        )}
      />
    ),
  },
  code: {
    title: "Code in a form",
    item: "field-code",
    code: `"use client";

import { CodeField } from "@/src/features/field-kit/fields/field-code";
import { FormKit } from "@/src/features/form-kit";
import { useState } from "react";
import { z } from "zod";

const schema = z.object({ value: z.string().regex(/^\\d{6}$/, "Enter exactly six digits.") });
const defaultValues: z.input<typeof schema> = { value: "" };

type Output = z.output<typeof schema>;

export function Example() {
  const [result, setResult] = useState<Output | null>(null);
  return (
    <div className="mx-auto w-full min-w-0 max-w-sm space-y-3">
      <FormKit schema={schema} defaultValues={defaultValues} onSubmit={setResult} className="space-y-3">
        {({ control, formState }) => (
          <>
            <FormKit.Field
    control={control}
    name="value"
    render={({ field, fieldState }) => (
      <CodeField
        length={6} required description="Example: 001234. No authentication is performed."
        label="Six-digit sample code"
        name={field.name}
        value={field.value}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        ref={field.ref}
        error={fieldState.error?.message}
        disabled={formState.isSubmitting}
      />
    )}
  />
            <FormKit.Actions className="flex flex-wrap justify-end gap-2">
          <FormKit.Reset onClick={() => setResult(null)} />
          <FormKit.Submit>Submit</FormKit.Submit>
        </FormKit.Actions>
          </>
        )}
      </FormKit>
      {result ? (
        <output
          aria-live="polite"
          className="block min-w-0 break-all whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
        >
          {JSON.stringify(result, null, 2)}
        </output>
      ) : null}
    </div>
  );
}`,
    Example: () => (
      <FormFieldExample
        schema={z.object({ value: z.string().regex(/^\d{6}$/, "Enter exactly six digits.") })}
        defaultValues={{ value: "" }}
        renderField={({ control, formState }) => (
          <FormKit.Field
            control={control}
            name="value"
            render={({ field, fieldState }) => (
              <CodeField
                length={6}
                required
                description="Example: 001234. No authentication is performed."
                label="Six-digit sample code"
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
                disabled={formState.isSubmitting}
              />
            )}
          />
        )}
      />
    ),
  },
  range: {
    title: "Range in a form",
    item: "field-range",
    code: `"use client";

import { RangeField } from "@/src/features/field-kit/fields/field-range";
import { FormKit } from "@/src/features/form-kit";
import { useState } from "react";
import { z } from "zod";

const schema = z.object({ value: z.number().int().min(30, "Choose at least 30.").max(100).multipleOf(10) });
const defaultValues: z.input<typeof schema> = { value: 0 };

type Output = z.output<typeof schema>;

export function Example() {
  const [result, setResult] = useState<Output | null>(null);
  return (
    <div className="mx-auto w-full min-w-0 max-w-sm space-y-3">
      <FormKit schema={schema} defaultValues={defaultValues} onSubmit={setResult} className="space-y-3">
        {({ control, formState }) => (
          <>
            <FormKit.Field
    control={control}
    name="value"
    render={({ field, fieldState }) => (
      <RangeField
        min={0} max={100} step={10}
        label="Opacity level"
        name={field.name}
        value={field.value}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        ref={field.ref}
        error={fieldState.error?.message}
        disabled={formState.isSubmitting}
      />
    )}
  />
            <FormKit.Actions className="flex flex-wrap justify-end gap-2">
          <FormKit.Reset onClick={() => setResult(null)} />
          <FormKit.Submit>Submit</FormKit.Submit>
        </FormKit.Actions>
          </>
        )}
      </FormKit>
      {result ? (
        <output
          aria-live="polite"
          className="block min-w-0 break-all whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
        >
          {JSON.stringify(result, null, 2)}
        </output>
      ) : null}
    </div>
  );
}`,
    Example: () => (
      <FormFieldExample
        schema={z.object({
          value: z.number().int().min(30, "Choose at least 30.").max(100).multipleOf(10),
        })}
        defaultValues={{ value: 0 }}
        renderField={({ control, formState }) => (
          <FormKit.Field
            control={control}
            name="value"
            render={({ field, fieldState }) => (
              <RangeField
                min={0}
                max={100}
                step={10}
                label="Opacity level"
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
                disabled={formState.isSubmitting}
              />
            )}
          />
        )}
      />
    ),
  },
  "searchable-select": {
    title: "Searchable select in a form",
    item: "field-searchable-select",
    code: `"use client";

import { SearchableSelectField } from "@/src/features/field-kit/fields/field-searchable-select";
import { FormKit } from "@/src/features/form-kit";
import { useState } from "react";
import { z } from "zod";

const schema = z.object({ value: z.enum(["circle", "square", "triangle"]).nullable().refine((value) => value !== null, "Choose a shape.") });
const defaultValues: z.input<typeof schema> = { value: null };

type Output = z.output<typeof schema>;

export function Example() {
  const [result, setResult] = useState<Output | null>(null);
  return (
    <div className="mx-auto w-full min-w-0 max-w-sm space-y-3">
      <FormKit schema={schema} defaultValues={defaultValues} onSubmit={setResult} className="space-y-3">
        {({ control, formState }) => (
          <>
            <FormKit.Field
    control={control}
    name="value"
    render={({ field, fieldState }) => (
      <SearchableSelectField
        options={[{ value: "circle", label: "Circle", group: "Round", keywords: ["round"] }, { value: "square", label: "Square", group: "Angular" }, { value: "triangle", label: "Triangle", group: "Angular" }]} clearable required
        label="Shape"
        name={field.name}
        value={field.value}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        ref={field.ref}
        error={fieldState.error?.message}
        disabled={formState.isSubmitting}
      />
    )}
  />
            <FormKit.Actions className="flex flex-wrap justify-end gap-2">
          <FormKit.Reset onClick={() => setResult(null)} />
          <FormKit.Submit>Submit</FormKit.Submit>
        </FormKit.Actions>
          </>
        )}
      </FormKit>
      {result ? (
        <output
          aria-live="polite"
          className="block min-w-0 break-all whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
        >
          {JSON.stringify(result, null, 2)}
        </output>
      ) : null}
    </div>
  );
}`,
    Example: () => (
      <FormFieldExample
        schema={z.object({
          value: z
            .enum(["circle", "square", "triangle"])
            .nullable()
            .refine((value) => value !== null, "Choose a shape."),
        })}
        defaultValues={{ value: null }}
        renderField={({ control, formState }) => (
          <FormKit.Field
            control={control}
            name="value"
            render={({ field, fieldState }) => (
              <SearchableSelectField
                options={[
                  { value: "circle", label: "Circle", group: "Round", keywords: ["round"] },
                  { value: "square", label: "Square", group: "Angular" },
                  { value: "triangle", label: "Triangle", group: "Angular" },
                ]}
                clearable
                required
                label="Shape"
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
                disabled={formState.isSubmitting}
              />
            )}
          />
        )}
      />
    ),
  },
  "searchable-multiple": {
    title: "Searchable multiple select in a form",
    item: "field-searchable-select",
    code: `"use client";

import { SearchableMultiSelectField } from "@/src/features/field-kit/fields/field-searchable-select";
import { FormKit } from "@/src/features/form-kit";
import { useState } from "react";
import { z } from "zod";

const schema = z.object({ value: z.array(z.enum(["circle", "square", "triangle"])).min(1, "Choose at least one shape.").max(2, "Choose no more than two shapes.") });
const defaultValues: z.input<typeof schema> = { value: [] };

type Output = z.output<typeof schema>;

export function Example() {
  const [result, setResult] = useState<Output | null>(null);
  return (
    <div className="mx-auto w-full min-w-0 max-w-sm space-y-3">
      <FormKit schema={schema} defaultValues={defaultValues} onSubmit={setResult} className="space-y-3">
        {({ control, formState }) => (
          <>
            <FormKit.Field
    control={control}
    name="value"
    render={({ field, fieldState }) => (
      <SearchableMultiSelectField
        options={[{ value: "circle", label: "Circle", group: "Round" }, { value: "square", label: "Square", group: "Angular" }, { value: "triangle", label: "Triangle", group: "Angular" }]} clearable required
        label="Shapes"
        name={field.name}
        value={field.value}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        ref={field.ref}
        error={fieldState.error?.message}
        disabled={formState.isSubmitting}
      />
    )}
  />
            <FormKit.Actions className="flex flex-wrap justify-end gap-2">
          <FormKit.Reset onClick={() => setResult(null)} />
          <FormKit.Submit>Submit</FormKit.Submit>
        </FormKit.Actions>
          </>
        )}
      </FormKit>
      {result ? (
        <output
          aria-live="polite"
          className="block min-w-0 break-all whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
        >
          {JSON.stringify(result, null, 2)}
        </output>
      ) : null}
    </div>
  );
}`,
    Example: () => (
      <FormFieldExample
        schema={z.object({
          value: z
            .array(z.enum(["circle", "square", "triangle"]))
            .min(1, "Choose at least one shape.")
            .max(2, "Choose no more than two shapes."),
        })}
        defaultValues={{ value: [] }}
        renderField={({ control, formState }) => (
          <FormKit.Field
            control={control}
            name="value"
            render={({ field, fieldState }) => (
              <SearchableMultiSelectField
                options={[
                  { value: "circle", label: "Circle", group: "Round" },
                  { value: "square", label: "Square", group: "Angular" },
                  { value: "triangle", label: "Triangle", group: "Angular" },
                ]}
                clearable
                required
                label="Shapes"
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
                disabled={formState.isSubmitting}
              />
            )}
          />
        )}
      />
    ),
  },
  segmented: {
    title: "Segmented choice in a form",
    item: "field-toggle-group",
    code: `"use client";

import { SegmentedField } from "@/src/features/field-kit/fields/field-toggle-group";
import { FormKit } from "@/src/features/form-kit";
import { useState } from "react";
import { z } from "zod";

const schema = z.object({ value: z.enum(["compact", "comfortable"]).nullable().refine((value) => value !== null, "Choose a density.") });
const defaultValues: z.input<typeof schema> = { value: null };

type Output = z.output<typeof schema>;

export function Example() {
  const [result, setResult] = useState<Output | null>(null);
  return (
    <div className="mx-auto w-full min-w-0 max-w-sm space-y-3">
      <FormKit schema={schema} defaultValues={defaultValues} onSubmit={setResult} className="space-y-3">
        {({ control, formState }) => (
          <>
            <FormKit.Field
    control={control}
    name="value"
    render={({ field, fieldState }) => (
      <SegmentedField
        options={[{ value: "compact", label: "Compact" }, { value: "comfortable", label: "Comfortable" }]} required
        label="View density"
        name={field.name}
        value={field.value}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        ref={field.ref}
        error={fieldState.error?.message}
        disabled={formState.isSubmitting}
      />
    )}
  />
            <FormKit.Actions className="flex flex-wrap justify-end gap-2">
          <FormKit.Reset onClick={() => setResult(null)} />
          <FormKit.Submit>Submit</FormKit.Submit>
        </FormKit.Actions>
          </>
        )}
      </FormKit>
      {result ? (
        <output
          aria-live="polite"
          className="block min-w-0 break-all whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
        >
          {JSON.stringify(result, null, 2)}
        </output>
      ) : null}
    </div>
  );
}`,
    Example: () => (
      <FormFieldExample
        schema={z.object({
          value: z
            .enum(["compact", "comfortable"])
            .nullable()
            .refine((value) => value !== null, "Choose a density."),
        })}
        defaultValues={{ value: null }}
        renderField={({ control, formState }) => (
          <FormKit.Field
            control={control}
            name="value"
            render={({ field, fieldState }) => (
              <SegmentedField
                options={[
                  { value: "compact", label: "Compact" },
                  { value: "comfortable", label: "Comfortable" },
                ]}
                required
                label="View density"
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
                disabled={formState.isSubmitting}
              />
            )}
          />
        )}
      />
    ),
  },
  "toggle-group": {
    title: "Toggle group in a form",
    item: "field-toggle-group",
    code: `"use client";

import { ToggleGroupField } from "@/src/features/field-kit/fields/field-toggle-group";
import { FormKit } from "@/src/features/form-kit";
import { useState } from "react";
import { z } from "zod";

const schema = z.object({ value: z.array(z.enum(["bold", "italic", "underline"])).min(1, "Choose at least one decoration.") });
const defaultValues: z.input<typeof schema> = { value: [] };

type Output = z.output<typeof schema>;

export function Example() {
  const [result, setResult] = useState<Output | null>(null);
  return (
    <div className="mx-auto w-full min-w-0 max-w-sm space-y-3">
      <FormKit schema={schema} defaultValues={defaultValues} onSubmit={setResult} className="space-y-3">
        {({ control, formState }) => (
          <>
            <FormKit.Field
    control={control}
    name="value"
    render={({ field, fieldState }) => (
      <ToggleGroupField
        options={[{ value: "bold", label: "Bold" }, { value: "italic", label: "Italic" }, { value: "underline", label: "Underline" }]} required
        label="Text decoration"
        name={field.name}
        value={field.value}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        ref={field.ref}
        error={fieldState.error?.message}
        disabled={formState.isSubmitting}
      />
    )}
  />
            <FormKit.Actions className="flex flex-wrap justify-end gap-2">
          <FormKit.Reset onClick={() => setResult(null)} />
          <FormKit.Submit>Submit</FormKit.Submit>
        </FormKit.Actions>
          </>
        )}
      </FormKit>
      {result ? (
        <output
          aria-live="polite"
          className="block min-w-0 break-all whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
        >
          {JSON.stringify(result, null, 2)}
        </output>
      ) : null}
    </div>
  );
}`,
    Example: () => (
      <FormFieldExample
        schema={z.object({
          value: z
            .array(z.enum(["bold", "italic", "underline"]))
            .min(1, "Choose at least one decoration."),
        })}
        defaultValues={{ value: [] }}
        renderField={({ control, formState }) => (
          <FormKit.Field
            control={control}
            name="value"
            render={({ field, fieldState }) => (
              <ToggleGroupField
                options={[
                  { value: "bold", label: "Bold" },
                  { value: "italic", label: "Italic" },
                  { value: "underline", label: "Underline" },
                ]}
                required
                label="Text decoration"
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
                disabled={formState.isSubmitting}
              />
            )}
          />
        )}
      />
    ),
  },
} as const;

export type FormFieldFamily = keyof typeof examples;

export function FormFieldPreview({ family }: { family: FormFieldFamily }) {
  const { title, item, code, Example } = examples[family];
  return (
    <DocsPreview
      contentLayout="form"
      mobileFirst
      title={title}
      filename={`${family}.tsx`}
      code={code}
      registryItems={["form-kit", item]}
    >
      <Example />
    </DocsPreview>
  );
}
