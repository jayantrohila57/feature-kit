"use client";

import { colorPalettePlugin } from "@features/field-kit/fields/color-palette";
import { currencyPlugin, formatCurrencyDraft } from "@features/field-kit/fields/currency";
import { passwordPlugin } from "@features/field-kit/fields/password";
import { slugPlugin } from "@features/field-kit/fields/slug";
import { FormKit, useFormKitPending } from "@features/form-kit";
import { useState } from "react";
import { z } from "zod";
import { PreviewFormContent, PreviewFormFooter } from "./preview.form-card";
import { DocsPreview } from "./preview.panel";

const palette = [
  { value: "blue", label: "Blue", color: "#2563eb" },
  { value: "green", label: "Green", color: "#15803d" },
  { value: "rose", label: "Rose", color: "#be123c" },
] as const;
const money = {
  currency: "EUR",
  locale: "de-DE",
  maxFractionDigits: 2,
  allowNegative: false,
} as const;

const schema = z
  .object({
    password: z.string().min(8, "Enter at least eight example characters."),
    slug: z
      .string()
      .refine(
        (value) => !slugPlugin.validate(value, { required: true }),
        "Use lowercase letters, numbers and single hyphens.",
      ),
    amount: z.string().transform((draft, ctx) => {
      const result = formatCurrencyDraft(draft, money);
      if (result.status !== "valid") {
        ctx.addIssue({
          code: "custom",
          message: "Enter a complete amount with at most two decimal digits.",
        });
        return z.NEVER;
      }
      return result.decimal;
    }),
    accent: z
      .enum(["blue", "green", "rose"])
      .nullable()
      .refine((value) => value !== null, "Choose an accent."),
  })
  .transform(({ password: _password, ...safeValues }) => safeValues);

type Input = z.input<typeof schema>;
type Output = z.output<typeof schema>;
const defaults: Input = { password: "", slug: "", amount: "", accent: null };

function PluginFields() {
  const pending = useFormKitPending();
  return (
    <>
      <FormKit.Field<Input, "password">
        name="password"
        render={(controller) => (
          <passwordPlugin.Component
            label="Example password"
            {...FormKit.bindField(controller, pending)}
            autoComplete="new-password"
            description="Use invented characters only; do not enter an actual password."
            required
          />
        )}
      />
      <FormKit.Field<Input, "slug">
        name="slug"
        render={(controller) => (
          <slugPlugin.Component
            label="Example path"
            {...FormKit.bindField(controller, pending)}
            normalizeOnBlur
            required
          />
        )}
      />
      <FormKit.Field<Input, "amount">
        name="amount"
        render={(controller) => (
          <currencyPlugin.Component
            {...money}
            label="Test amount"
            {...FormKit.bindField(controller, pending)}
            description="For example, 1234,50."
            required
          />
        )}
      />
      <FormKit.Field<Input, "accent">
        name="accent"
        render={(controller) => (
          <colorPalettePlugin.Component
            label="Accent"
            options={palette}
            {...FormKit.bindField<string | null>(controller, pending)}
            required
          />
        )}
      />
    </>
  );
}

export function OptionalPluginsForm() {
  const [result, setResult] = useState<Output | null>(null);
  return (
    <div className="mx-auto w-full max-w-md min-w-0 space-y-3">
      <FormKit
        schema={schema}
        defaultValues={defaults}
        className="space-y-4 [&>[data-slot=form-kit-error]]:mx-(--card-spacing)"
        resetOnSuccess
        onSubmit={(values) => setResult(values)}
      >
        <PreviewFormContent>
          <PluginFields />
        </PreviewFormContent>
        <PreviewFormFooter className="flex flex-wrap justify-end gap-2">
          <FormKit.Reset onClick={() => setResult(null)} />
          <FormKit.Submit>Validate example</FormKit.Submit>
        </PreviewFormFooter>
      </FormKit>
      {result && (
        <PreviewFormContent>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">
              Validated non-secret values (password omitted)
            </p>
            <output
              aria-live="polite"
              className="block whitespace-pre-wrap break-words rounded-md bg-secondary p-3 font-mono text-xs"
            >
              {JSON.stringify(result, null, 2)}
            </output>
          </div>
        </PreviewFormContent>
      )}
    </div>
  );
}

export function FormOptionalPluginsPreview() {
  return (
    <DocsPreview
      contentLayout="form"
      mobileFirst
      title="Optional field plugins with typed form values"
      filename="optional-plugins.tsx"
      registryItems={[
        "form-kit",
        "field-password",
        "field-slug",
        "field-currency",
        "field-color-palette",
      ]}
      code={
        '"use client";\n\nimport { colorPalettePlugin } from "@/src/features/field-kit/fields/field-color-palette";\nimport { currencyPlugin, formatCurrencyDraft } from "@/src/features/field-kit/fields/field-currency";\nimport { passwordPlugin } from "@/src/features/field-kit/fields/field-password";\nimport { slugPlugin } from "@/src/features/field-kit/fields/field-slug";\nimport { FormKit, useFormKitPending } from "@/src/features/form-kit";\nimport { useState } from "react";\nimport { z } from "zod";\n\nconst palette = [\n  { value: "blue", label: "Blue", color: "#2563eb" },\n  { value: "green", label: "Green", color: "#15803d" },\n  { value: "rose", label: "Rose", color: "#be123c" },\n] as const;\nconst money = {\n  currency: "EUR",\n  locale: "de-DE",\n  maxFractionDigits: 2,\n  allowNegative: false,\n} as const;\n\nconst schema = z.object({\n  password: z.string().min(8, "Enter at least eight example characters."),\n  slug: z.string().refine(value => !slugPlugin.validate(value, {required:true}), "Use lowercase letters, numbers and single hyphens."),\n  amount: z.string().transform((draft, ctx) => {\n    const result = formatCurrencyDraft(draft, money);\n    if (result.status !== "valid") {\n      ctx.addIssue({ code: "custom", message: "Enter a complete amount with at most two decimal digits." });\n      return z.NEVER;\n    }\n    return result.decimal;\n  }),\n  accent: z.enum(["blue", "green", "rose"]).nullable().refine(\n    (value) => value !== null,\n    "Choose an accent.",\n  ),\n}).transform(({ password: _password, ...safeValues }) => safeValues);\n\ntype Input = z.input<typeof schema>;\ntype Output = z.output<typeof schema>;\nconst defaults: Input = { password: "", slug: "", amount: "", accent: null };\n\nfunction PluginFields() {\n  const pending = useFormKitPending();\n  return (\n    <>\n      <FormKit.Field<Input, "password">\n        name="password"\n        render={(controller) => (\n          <passwordPlugin.Component label="Example password" {...FormKit.bindField(controller, pending)} autoComplete="new-password"\n            description="Use invented characters only; do not enter an actual password." required />\n        )}\n      />\n      <FormKit.Field<Input, "slug">\n        name="slug"\n        render={(controller) => (\n          <slugPlugin.Component label="Example path" {...FormKit.bindField(controller, pending)} normalizeOnBlur required />\n        )}\n      />\n      <FormKit.Field<Input, "amount">\n        name="amount"\n        render={(controller) => (\n          <currencyPlugin.Component {...money} label="Test amount" {...FormKit.bindField(controller, pending)}\n            description="For example, 1234,50." required />\n        )}\n      />\n      <FormKit.Field<Input, "accent">\n        name="accent"\n        render={(controller) => (\n          <colorPalettePlugin.Component label="Accent" options={palette} {...FormKit.bindField<string | null>(controller, pending)} required />\n        )}\n      />\n    </>\n  );\n}\n\nexport function OptionalPluginsForm() {\n  const [result, setResult] = useState<Output | null>(null);\n  return (\n    <div className="mx-auto w-full max-w-md min-w-0 space-y-3">\n      <FormKit schema={schema} defaultValues={defaults} className="space-y-4" resetOnSuccess\n        onSubmit={(values) => setResult(values)}>\n        <PluginFields />\n        <FormKit.Actions className="flex flex-wrap justify-end gap-2">\n          <FormKit.Reset onClick={() => setResult(null)} />\n          <FormKit.Submit>Validate example</FormKit.Submit>\n        </FormKit.Actions>\n      </FormKit>\n      {result && (\n        <div className="space-y-1">\n          <p className="text-xs text-muted-foreground">Validated non-secret values (password omitted)</p>\n          <output aria-live="polite" className="block whitespace-pre-wrap break-words rounded-md bg-secondary p-3 font-mono text-xs">\n            {JSON.stringify(result, null, 2)}\n          </output>\n        </div>\n      )}\n    </div>\n  );\n}\n'
      }
    >
      <OptionalPluginsForm />
    </DocsPreview>
  );
}
