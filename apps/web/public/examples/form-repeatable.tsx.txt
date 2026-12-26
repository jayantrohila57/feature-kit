"use client";

import { FieldKit } from "@features/field-kit/core";
import { TextField } from "@features/field-kit/fields/text";
import { FormKit, useFieldArray, useFormContext, useFormKitPending } from "@features/form-kit";
import { Button } from "@packages/ui/components/button";
import { useState } from "react";
import { z } from "zod";
import { PreviewFormContent, PreviewFormFooter } from "./preview.form-card";
import { DocsPreview } from "./preview.panel";

const schema = z
  .object({
    members: z
      .array(z.object({ email: z.email("Enter a valid email.") }))
      .min(1)
      .max(5),
  })
  .superRefine(({ members }, context) => {
    const seen = new Set<string>();
    members.forEach((member, index) => {
      const key = member.email.toLowerCase();
      if (seen.has(key)) {
        context.addIssue({
          code: "custom",
          path: ["members", index, "email"],
          message: "This email is already in the list.",
        });
      }
      seen.add(key);
    });
  });

type Input = z.input<typeof schema>;

function MemberRows() {
  const { control } = useFormContext<Input>();
  const { fields, append, remove } = useFieldArray({ control, name: "members" });
  const pending = useFormKitPending();

  return (
    <FieldKit>
      <p className="text-xs text-muted-foreground">{fields.length} of 5 members</p>
      {fields.map((row, index) => (
        <div key={row.id} className="flex min-w-0 items-end gap-2">
          <div className="min-w-0 flex-1">
            <FormKit.Field
              control={control}
              name={`members.${index}.email` as const}
              render={({ field, fieldState }) => (
                <TextField
                  label={`Member ${index + 1} email`}
                  type="email"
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
          </div>
          <Button
            type="button"
            variant="outline"
            className="shrink-0"
            aria-label={`Remove member ${index + 1}`}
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
        className="w-fit"
        disabled={pending || fields.length >= 5}
        onClick={() => append({ email: "" })}
      >
        Add member
      </Button>
    </FieldKit>
  );
}

export function MemberInviteForm() {
  const [submitted, setSubmitted] = useState<Input | null>(null);

  return (
    <div className="space-y-4">
      <FormKit
        schema={schema}
        defaultValues={{ members: [{ email: "" }] }}
        className="space-y-4 [&>[data-slot=form-kit-error]]:mx-(--card-spacing)"
        onSubmit={async (values) => {
          await new Promise((resolve) => setTimeout(resolve, 600));
          setSubmitted(values);
        }}
      >
        <PreviewFormContent>
          <MemberRows />
        </PreviewFormContent>
        <PreviewFormFooter className="flex flex-wrap justify-end gap-2">
          <FormKit.Reset onClick={() => setSubmitted(null)} />
          <FormKit.Submit pendingChildren="Preparing…">Review invitations</FormKit.Submit>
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

export function FormRepeatablePreview() {
  return (
    <DocsPreview
      contentLayout="form"
      registryItems={["form-kit", "field-text"]}
      consumerAliases
      sourceHref="/examples/form-repeatable.tsx.txt"
      title="Repeatable member invitations"
      filename="member-invite.tsx"
      code={`"use client";

import { FieldKit } from "@/src/features/field-kit/field-kit";
import { TextField } from "@/src/features/field-kit/fields/field-text";
import { FormKit, useFieldArray, useFormContext, useFormKitPending } from "@/src/features/form-kit";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { z } from "zod";

const schema = z
  .object({
    members: z
      .array(z.object({ email: z.email("Enter a valid email.") }))
      .min(1)
      .max(5),
  })
  .superRefine(({ members }, context) => {
    const seen = new Set<string>();
    members.forEach((member, index) => {
      const key = member.email.toLowerCase();
      if (seen.has(key)) {
        context.addIssue({
          code: "custom",
          path: ["members", index, "email"],
          message: "This email is already in the list.",
        });
      }
      seen.add(key);
    });
  });

type Input = z.input<typeof schema>;

function MemberRows() {
  const { control } = useFormContext<Input>();
  const { fields, append, remove } = useFieldArray({ control, name: "members" });
  const pending = useFormKitPending();

  return (
    <FieldKit>
      <p className="text-xs text-muted-foreground">{fields.length} of 5 members</p>
      {fields.map((row, index) => (
        <div key={row.id} className="flex min-w-0 items-end gap-2">
          <div className="min-w-0 flex-1">
            <FormKit.Field
              control={control}
              name={\`members.\${index}.email\` as const}
              render={({ field, fieldState }) => (
                <TextField
                  label={\`Member \${index + 1} email\`}
                  type="email"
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
          </div>
          <Button
            type="button"
            variant="outline"
            className="shrink-0"
            aria-label={\`Remove member \${index + 1}\`}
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
        className="w-fit"
        disabled={pending || fields.length >= 5}
        onClick={() => append({ email: "" })}
      >
        Add member
      </Button>
    </FieldKit>
  );
}

export function MemberInviteForm() {
  const [submitted, setSubmitted] = useState<Input | null>(null);

  return (
    <div className="space-y-4">
      <FormKit
        schema={schema}
        defaultValues={{ members: [{ email: "" }] }}
        className="space-y-4"
        onSubmit={async (values) => {
          await new Promise((resolve) => setTimeout(resolve, 600));
          setSubmitted(values);
        }}
      >
        <MemberRows />
        <FormKit.Actions className="flex flex-wrap justify-end gap-2">
          <FormKit.Reset onClick={() => setSubmitted(null)} />
          <FormKit.Submit pendingChildren="Preparing…">Review invitations</FormKit.Submit>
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
      <MemberInviteForm />
    </DocsPreview>
  );
}
