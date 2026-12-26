"use client";

import { TextField } from "@features/field-kit";
import {
  type FieldPath,
  FormKit,
  type FormKitServerErrors,
  useFieldArray,
  useFormContext,
  useFormKitPending,
  useFormState,
  useWatch,
} from "@features/form-kit";
import { Button } from "@packages/ui/components/button";
import { useId, useState } from "react";
import { z } from "zod";
import { PreviewFormContent, PreviewFormFooter } from "./preview.form-card";
import { DocsPreview } from "./preview.panel";

const schema = z.object({
  groups: z
    .array(
      z.object({
        title: z.string().trim().min(2, "Enter a group name."),
        items: z
          .array(
            z.object({
              label: z.string().trim().min(2, "Enter an item label."),
            }),
          )
          .min(1)
          .max(3),
      }),
    )
    .min(1)
    .max(3),
});

type Input = z.input<typeof schema>;
type Output = z.output<typeof schema>;
const defaults: Input = { groups: [{ title: "", items: [{ label: "" }] }] };

class ExampleRejection extends Error {
  constructor(readonly details: FormKitServerErrors<Input>) {
    super("Example submission rejected");
  }
}

function ItemRows({ groupIndex }: { groupIndex: number }) {
  const { control } = useFormContext<Input>();
  const pending = useFormKitPending();
  const { fields, append, remove } = useFieldArray({
    control,
    name: `groups.${groupIndex}.items` as const,
  });
  return (
    <div className="space-y-2">
      {fields.map((row, index) => (
        <div key={row.id} className="flex min-w-0 flex-wrap items-end gap-2">
          <div className="min-w-0 flex-1 basis-36">
            <FormKit.Field
              control={control}
              name={`groups.${groupIndex}.items.${index}.label` as const}
              render={({ field, fieldState }) => (
                <TextField
                  label={`Item ${index + 1}`}
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                  ref={field.ref}
                  onBlur={field.onBlur}
                  error={fieldState.error?.message}
                  disabled={pending}
                  required
                />
              )}
            />
          </div>
          <Button
            type="button"
            variant="outline"
            aria-label={`Remove item ${index + 1} from group ${groupIndex + 1}`}
            disabled={pending || fields.length === 1}
            onClick={() => remove(index)}
          >
            Remove
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={pending || fields.length >= 3}
        onClick={() => append({ label: "" })}
      >
        Add item
      </Button>
    </div>
  );
}

function GroupRows() {
  const { control } = useFormContext<Input>();
  const pending = useFormKitPending();
  const { fields, append, remove } = useFieldArray({ control, name: "groups" });
  return (
    <div className="space-y-3">
      {fields.map((group, index) => (
        <fieldset
          key={group.id}
          className="min-w-0 space-y-3 rounded-md border p-3"
          disabled={pending}
        >
          <legend className="px-1 text-sm font-medium">Group {index + 1}</legend>
          <FormKit.Field
            control={control}
            name={`groups.${index}.title` as const}
            render={({ field, fieldState }) => (
              <TextField
                label="Group name"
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
          {/* When the parent index changes, remount its nested array hook at the new path. */}
          {/* biome-ignore lint/suspicious/noArrayIndexKey: The outer fieldset uses the stable group ID; the nested useFieldArray must remount when its path index changes. */}
          <ItemRows key={index} groupIndex={index} />
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={`Remove group ${index + 1}`}
            disabled={pending || fields.length === 1}
            onClick={() => remove(index)}
          >
            Remove group
          </Button>
        </fieldset>
      ))}
      <Button
        type="button"
        variant="outline"
        disabled={pending || fields.length >= 3}
        onClick={() => append({ title: "", items: [{ label: "" }] })}
      >
        Add group
      </Button>
    </div>
  );
}

function ErrorSummary({ heading: Heading = "h3" }: { heading?: "h3" | "h4" } = {}) {
  const headingId = useId();
  const { control, setFocus, getFieldState } = useFormContext<Input>();
  const groups = useWatch({ control, name: "groups" }) ?? [];
  const formState = useFormState({ control });
  const pending = useFormKitPending();
  const paths: { name: FieldPath<Input>; label: string }[] = groups.flatMap((group, index) => [
    { name: `groups.${index}.title` as const, label: `Group ${index + 1} name` },
    ...group.items.map((_, item) => ({
      name: `groups.${index}.items.${item}.label` as const,
      label: `Group ${index + 1}, item ${item + 1}`,
    })),
  ]);
  const errors = paths.flatMap((path) => {
    const message = getFieldState(path.name, formState).error?.message;
    return message ? [{ ...path, message }] : [];
  });
  return (
    <>
      <p aria-live="polite" className="sr-only">
        {errors.length ? `${errors.length} fields need attention.` : ""}
      </p>
      {errors.length > 0 && (
        <section
          aria-labelledby={headingId}
          className="rounded-md border border-destructive/30 p-3"
        >
          <Heading id={headingId} className="text-sm font-medium">
            Review these fields
          </Heading>
          <ul className="mt-2 space-y-1">
            {errors.map(({ name, label, message }) => (
              <li key={name}>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => setFocus(name)}
                  className="text-start text-sm text-destructive underline underline-offset-2 focus-visible:outline focus-visible:outline-offset-2"
                >
                  {label}: {message}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

export function NestedCollectionsForm({
  summaryHeading = "h3",
}: {
  summaryHeading?: "h3" | "h4";
} = {}) {
  const [failNext, setFailNext] = useState(false);
  const [saved, setSaved] = useState<Output | null>(null);
  return (
    <div className="mx-auto w-full max-w-lg min-w-0 space-y-3">
      <FormKit
        schema={schema}
        defaultValues={defaults}
        className="space-y-4 [&>[data-slot=form-kit-error]]:mx-(--card-spacing)"
        mapServerError={(error) =>
          error instanceof ExampleRejection
            ? error.details
            : { form: "The request failed. Try again." }
        }
        onSubmit={async (values) => {
          setSaved(null);
          await new Promise((resolve) => setTimeout(resolve, 400));
          if (failNext) {
            setFailNext(false);
            throw new ExampleRejection({
              form: "Temporary service error. Your input is safe; try again.",
            });
          }
          const errors: NonNullable<FormKitServerErrors<Input>["fields"]> = {};
          values.groups.forEach((group, index) => {
            group.items.forEach((item, itemIndex) => {
              if (item.label.toLowerCase() === "reserved") {
                errors[`groups.${index}.items.${itemIndex}.label`] =
                  "This label is reserved. Choose another.";
              }
            });
          });
          if (Object.keys(errors).length > 0) {
            throw new ExampleRejection({ form: "Some labels could not be saved.", fields: errors });
          }
          setSaved(values);
        }}
      >
        <PreviewFormContent>
          <ErrorSummary heading={summaryHeading} />
          <GroupRows />
        </PreviewFormContent>
        <PreviewFormFooter className="flex flex-wrap justify-end gap-2">
          <FormKit.Reset
            onClick={() => {
              setSaved(null);
              setFailNext(false);
            }}
          />
          <FormKit.Submit pendingChildren="Saving…">Save groups</FormKit.Submit>
        </PreviewFormFooter>
      </FormKit>
      <PreviewFormContent>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={failNext}
          onClick={() => setFailNext(true)}
        >
          {failNext ? "Next valid save will fail" : "Simulate temporary failure"}
        </Button>
      </PreviewFormContent>
      {saved && (
        <PreviewFormContent>
          <output
            aria-live="polite"
            className="block whitespace-pre-wrap break-words rounded-md bg-secondary p-3 text-xs"
          >
            {JSON.stringify(saved, null, 2)}
          </output>
        </PreviewFormContent>
      )}
    </div>
  );
}

export function FormNestedCollectionsPreview({
  summaryHeading = "h3",
}: {
  summaryHeading?: "h3" | "h4";
} = {}) {
  return (
    <DocsPreview
      contentLayout="form"
      registryItems={["form-kit", "field-text"]}
      title="Nested groups with recoverable errors"
      filename="nested-collections.tsx"
      code={
        // biome-ignore lint/suspicious/noTemplateCurlyInString: Literal template expressions are part of the copyable example source.
        '"use client";\n\nimport { TextField } from "@/src/features/field-kit/fields/field-text";\nimport {\n  type FieldPath,\n  FormKit,\n  type FormKitServerErrors,\n  useFieldArray,\n  useFormContext,\n  useFormKitPending,\n  useFormState,\n  useWatch,\n} from "@/src/features/form-kit";\nimport { Button } from "@/components/ui/button";\nimport { useId, useState } from "react";\nimport { z } from "zod";\n\nconst schema = z.object({\n  groups: z.array(z.object({\n    title: z.string().trim().min(2, "Enter a group name."),\n    items: z.array(z.object({\n      label: z.string().trim().min(2, "Enter an item label."),\n    })).min(1).max(3),\n  })).min(1).max(3),\n});\n\ntype Input = z.input<typeof schema>;\ntype Output = z.output<typeof schema>;\nconst defaults: Input = { groups: [{ title: "", items: [{ label: "" }] }] };\n\nclass ExampleRejection extends Error {\n  constructor(readonly details: FormKitServerErrors<Input>) {\n    super("Example submission rejected");\n  }\n}\n\nfunction ItemRows({ groupIndex }: { groupIndex: number }) {\n  const { control } = useFormContext<Input>();\n  const pending = useFormKitPending();\n  const { fields, append, remove } = useFieldArray({\n    control,\n    name: `groups.${groupIndex}.items` as const,\n  });\n  return (\n    <div className="space-y-2">\n      {fields.map((row, index) => (\n        <div key={row.id} className="flex min-w-0 flex-wrap items-end gap-2">\n          <div className="min-w-0 flex-1 basis-36">\n            <FormKit.Field\n              control={control}\n              name={`groups.${groupIndex}.items.${index}.label` as const}\n              render={({ field, fieldState }) => (\n                <TextField label={`Item ${index + 1}`} name={field.name}\n                  value={field.value} onValueChange={field.onChange}\n                  ref={field.ref} onBlur={field.onBlur}\n                  error={fieldState.error?.message} disabled={pending} required />\n              )}\n            />\n          </div>\n          <Button type="button" variant="outline" aria-label={`Remove item ${index + 1} from group ${groupIndex + 1}`}\n            disabled={pending || fields.length === 1} onClick={() => remove(index)}>Remove</Button>\n        </div>\n      ))}\n      <Button type="button" variant="outline" size="sm" disabled={pending || fields.length >= 3}\n        onClick={() => append({ label: "" })}>Add item</Button>\n    </div>\n  );\n}\n\nfunction GroupRows() {\n  const { control } = useFormContext<Input>();\n  const pending = useFormKitPending();\n  const { fields, append, remove } = useFieldArray({ control, name: "groups" });\n  return (\n    <div className="space-y-3">\n      {fields.map((group, index) => (\n        <fieldset key={group.id} className="min-w-0 space-y-3 rounded-md border p-3" disabled={pending}>\n          <legend className="px-1 text-sm font-medium">Group {index + 1}</legend>\n          <FormKit.Field control={control} name={`groups.${index}.title` as const}\n            render={({ field, fieldState }) => (\n              <TextField label="Group name" name={field.name} value={field.value}\n                onValueChange={field.onChange} onBlur={field.onBlur} ref={field.ref}\n                error={fieldState.error?.message} disabled={pending} required />\n            )}\n          />\n          {/* When the parent index changes, remount its nested array hook at the new path. */}\n          <ItemRows key={index} groupIndex={index} />\n          <Button type="button" variant="outline" size="sm" aria-label={`Remove group ${index + 1}`}\n            disabled={pending || fields.length === 1} onClick={() => remove(index)}>Remove group</Button>\n        </fieldset>\n      ))}\n      <Button type="button" variant="outline" disabled={pending || fields.length >= 3}\n        onClick={() => append({ title: "", items: [{ label: "" }] })}>Add group</Button>\n    </div>\n  );\n}\n\nfunction ErrorSummary({ heading: Heading = "h3" }: { heading?: "h3" | "h4" } = {}) {\n  const headingId = useId();\n  const { control, setFocus, getFieldState } = useFormContext<Input>();\n  const groups = useWatch({ control, name: "groups" }) ?? [];\n  const formState = useFormState({ control });\n  const pending = useFormKitPending();\n  const paths: { name: FieldPath<Input>; label: string }[] = groups.flatMap((group, index) => [\n    { name: `groups.${index}.title` as const, label: `Group ${index + 1} name` },\n    ...group.items.map((_, item) => ({\n      name: `groups.${index}.items.${item}.label` as const,\n      label: `Group ${index + 1}, item ${item + 1}`,\n    })),\n  ]);\n  const errors = paths.flatMap((path) => {\n    const message = getFieldState(path.name, formState).error?.message;\n    return message ? [{ ...path, message }] : [];\n  });\n  return (\n    <>\n      <p aria-live="polite" className="sr-only">\n        {errors.length ? `${errors.length} fields need attention.` : ""}\n      </p>\n      {errors.length > 0 && (\n        <section aria-labelledby={headingId} className="rounded-md border border-destructive/30 p-3">\n          <Heading id={headingId} className="text-sm font-medium">Review these fields</Heading>\n          <ul className="mt-2 space-y-1">\n            {errors.map(({ name, label, message }) => (\n              <li key={name}>\n                <button type="button" disabled={pending} onClick={() => setFocus(name)}\n                  className="text-start text-sm text-destructive underline underline-offset-2 focus-visible:outline focus-visible:outline-offset-2">\n                  {label}: {message}\n                </button>\n              </li>\n            ))}\n          </ul>\n        </section>\n      )}\n    </>\n  );\n}\n\nexport function NestedCollectionsForm({ summaryHeading = "h3" }: { summaryHeading?: "h3" | "h4" } = {}) {\n  const [failNext, setFailNext] = useState(false);\n  const [saved, setSaved] = useState<Output | null>(null);\n  return (\n    <div className="mx-auto w-full max-w-lg min-w-0 space-y-3">\n      <FormKit schema={schema} defaultValues={defaults} className="space-y-4"\n        mapServerError={(error) => error instanceof ExampleRejection ? error.details : { form: "The request failed. Try again." }}\n        onSubmit={async (values) => {\n          setSaved(null);\n          await new Promise((resolve) => setTimeout(resolve, 400));\n          if (failNext) {\n            setFailNext(false);\n            throw new ExampleRejection({ form: "Temporary service error. Your input is safe; try again." });\n          }\n          const errors: NonNullable<FormKitServerErrors<Input>["fields"]> = {};\n          values.groups.forEach((group, index) => {\n            group.items.forEach((item, itemIndex) => {\n              if (item.label.toLowerCase() === "reserved") {\n                errors[`groups.${index}.items.${itemIndex}.label`] = "This label is reserved. Choose another.";\n              }\n            });\n          });\n          if (Object.keys(errors).length > 0) {\n            throw new ExampleRejection({ form: "Some labels could not be saved.", fields: errors });\n          }\n          setSaved(values);\n        }}\n      >\n        <ErrorSummary heading={summaryHeading} />\n        <GroupRows />\n        <FormKit.Actions className="flex flex-wrap justify-end gap-2">\n          <FormKit.Reset onClick={() => { setSaved(null); setFailNext(false); }} />\n          <FormKit.Submit pendingChildren="Saving…">Save groups</FormKit.Submit>\n        </FormKit.Actions>\n      </FormKit>\n      <Button type="button" variant="outline" size="sm" disabled={failNext}\n        onClick={() => setFailNext(true)}>{failNext ? "Next valid save will fail" : "Simulate temporary failure"}</Button>\n      {saved && <output aria-live="polite" className="block whitespace-pre-wrap break-words rounded-md bg-secondary p-3 text-xs">\n        {JSON.stringify(saved, null, 2)}\n      </output>}\n    </div>\n  );\n}\n'
      }
    >
      <NestedCollectionsForm summaryHeading={summaryHeading} />
    </DocsPreview>
  );
}
