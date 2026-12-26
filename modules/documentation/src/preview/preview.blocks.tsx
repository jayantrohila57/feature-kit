"use client";

import {
  AccountSettingsBlock,
  PasswordResetBlock,
  SignInBlock,
  SignUpBlock,
  WorkspaceSetupBlock,
} from "@features/blocks";
import {
  type FieldValues,
  FormKit,
  type FormKitProps,
  useFormKitLocalization,
} from "@features/form-kit";
import {
  ConfiguredForm,
  type FormFieldDefinition,
  parseFormConfig,
} from "@features/form-kit/config";
import { useId, useState } from "react";
import { z } from "zod";
import { blockSources } from "./preview.blocks.source.generated";
import { DocsPreview } from "./preview.panel";

export type BlockKind = keyof typeof blockSources;

const blockWorkspaceFields = {
  "sign-in": ["text", "checkbox"],
  "sign-up": ["text"],
  "password-reset": ["text"],
  "account-settings": ["text", "checkbox"],
  "workspace-setup": ["text", "textarea"],
} as const satisfies Record<BlockKind, readonly string[]>;

function getBlockPrompt(kind: BlockKind) {
  const fields = blockWorkspaceFields[kind];
  return [
    "Install the Feature Kit block into my existing application. Use the existing React and shadcn configuration, theme, routing, API, and authentication provider.",
    `For a single app, inspect and install @feature-kit/block-${kind} with the configured Feature Kit registry.`,
    `For a monorepo, install only the prerequisite ${fields.map((field) => `@feature-kit/field-${field}-workspace`).join(", ")} in the Field Kit workspace and @feature-kit/form-kit-workspace in the Form Kit workspace. Expose ${fields.map((field) => `@features/field-kit/fields/${field}`).join(", ")} and the @features/form-kit root export. A full Field Kit installation is not needed.`,
    "From the workspace root declare the dependencies using: pnpm --filter @features/blocks add '@features/field-kit@workspace:*' '@features/form-kit@workspace:*'. The filter must be your actual blocks package name.",
    `From the blocks workspace dry-run and install @feature-kit/block-${kind}-workspace. Do not use --overwrite. Adjust only the import adapters if package names differ. Merge the "./${kind}": "./src/block-${kind}.tsx" export into your blocks package.json. From the repo root run pnpm --filter web add '@features/blocks@workspace:*' (adapt web to the app's actual name). Import the block from @features/blocks/${kind}.`,
    "Connect the required onSubmit callback to the application's trusted backend. Keep authorization, rate limits, password policies, sessions and persistence outside the block. Do not invent a backend or log credentials.",
    "Check keyboard interaction, accessible error and pending states, and responsive layout.",
    "Canonical block source:",
    blockSources[kind],
  ].join("\n\n");
}

export function BlockPreview({ kind, mode = "jsx" }: { kind: BlockKind; mode?: "jsx" | "object" }) {
  const [feedback, setFeedback] = useState("");
  if (mode === "object") return <ConfiguredBlockExample kind={kind} />;
  switch (kind) {
    case "account-settings":
      return (
        <DocsPreview
          title="Account settings"
          code={blockSources[kind]}
          agentPrompt={getBlockPrompt(kind)}
          filename="block-account-settings.tsx"
          registryItems={["block-account-settings"]}
        >
          <AccountSettingsBlock
            heading="h3"
            defaultValues={{ displayName: "Demo User", email: "demo@example.com", updates: false }}
            onSubmit={() => {
              setFeedback("Changes received by the local preview.");
            }}
          />
          {feedback && (
            <p
              role="status"
              className="mx-auto mt-4 max-w-lg rounded-md border border-border bg-secondary p-3 text-sm text-foreground"
            >
              {feedback}
            </p>
          )}
        </DocsPreview>
      );
    case "sign-in":
      return (
        <DocsPreview
          title="Sign in"
          code={blockSources[kind]}
          agentPrompt={getBlockPrompt(kind)}
          filename="block-sign-in.tsx"
          registryItems={["block-sign-in"]}
        >
          <SignInBlock
            heading="h3"
            onSubmit={() => {
              setFeedback(
                "The local preview received a valid sign-in submission. No session was created.",
              );
            }}
          />
          {feedback && (
            <p
              role="status"
              className="mx-auto mt-4 max-w-lg rounded-md border border-border bg-secondary p-3 text-sm text-foreground"
            >
              {feedback}
            </p>
          )}
        </DocsPreview>
      );
    case "sign-up":
      return (
        <DocsPreview
          title="Create account"
          code={blockSources[kind]}
          agentPrompt={getBlockPrompt(kind)}
          filename="block-sign-up.tsx"
          registryItems={["block-sign-up"]}
        >
          <SignUpBlock
            heading="h3"
            onSubmit={() => {
              setFeedback(
                "The local preview received valid registration details. No account was created.",
              );
            }}
          />
          {feedback && (
            <p
              role="status"
              className="mx-auto mt-4 max-w-lg rounded-md border border-border bg-secondary p-3 text-sm text-foreground"
            >
              {feedback}
            </p>
          )}
        </DocsPreview>
      );
    case "password-reset":
      return (
        <DocsPreview
          title="Request password reset"
          code={blockSources[kind]}
          agentPrompt={getBlockPrompt(kind)}
          filename="block-password-reset.tsx"
          registryItems={["block-password-reset"]}
        >
          <PasswordResetBlock
            heading="h3"
            onSubmit={() => {
              setFeedback(
                "If an account exists, a reset link would be sent. This preview sends nothing.",
              );
            }}
          />
          {feedback && (
            <p
              role="status"
              className="mx-auto mt-4 max-w-lg rounded-md border border-border bg-secondary p-3 text-sm text-foreground"
            >
              {feedback}
            </p>
          )}
        </DocsPreview>
      );
    case "workspace-setup":
      return (
        <DocsPreview
          title="Workspace setup"
          code={blockSources[kind]}
          agentPrompt={getBlockPrompt(kind)}
          filename="block-workspace-setup.tsx"
          registryItems={["block-workspace-setup"]}
        >
          <WorkspaceSetupBlock
            heading="h3"
            defaultValues={{ name: "Design team", slug: "design-team", description: "" }}
            onSubmit={() => {
              setFeedback("Workspace details received by the local preview.");
            }}
          />
          {feedback && (
            <p
              role="status"
              className="mx-auto mt-4 max-w-lg rounded-md border border-border bg-secondary p-3 text-sm text-foreground"
            >
              {feedback}
            </p>
          )}
        </DocsPreview>
      );
  }
}

// These are documentation examples: the installed JSX blocks remain unchanged.
// Only field descriptors are JSON data; schemas and callbacks are trusted code.
const signInSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
  remember: z.boolean(),
});
const signInDefinition = {
  fields: [
    {
      type: "text",
      name: "email",
      label: "Email address",
      inputType: "email",
      autoComplete: "username",
      required: true,
    },
    {
      type: "text",
      name: "password",
      label: "Password",
      inputType: "password",
      autoComplete: "current-password",
      required: true,
    },
    { type: "checkbox", name: "remember", label: "Keep me signed in" },
  ] as const satisfies readonly FormFieldDefinition<z.input<typeof signInSchema>>[],
  defaultValues: { email: "", password: "", remember: false },
};

const signUpSchema = z
  .object({
    name: z.string().trim().min(2, "Enter at least two characters.").max(80),
    email: z.email("Enter a valid email address."),
    password: z.string().min(8, "Use at least eight characters."),
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine(({ password, confirmPassword }) => password === confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords must match.",
  })
  .transform(({ name, email, password }) => ({ name, email, password }));
const signUpDefinition = {
  fields: [
    { type: "text", name: "name", label: "Name", autoComplete: "name", required: true },
    {
      type: "text",
      name: "email",
      label: "Email address",
      inputType: "email",
      autoComplete: "email",
      required: true,
    },
    {
      type: "text",
      name: "password",
      label: "Password",
      inputType: "password",
      autoComplete: "new-password",
      required: true,
    },
    {
      type: "text",
      name: "confirmPassword",
      label: "Confirm password",
      inputType: "password",
      autoComplete: "new-password",
      required: true,
    },
  ] as const satisfies readonly FormFieldDefinition<z.input<typeof signUpSchema>>[],
  defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
};

const resetSchema = z.object({ email: z.email("Enter a valid email address.") });
const resetDefinition = {
  fields: [
    {
      type: "text",
      name: "email",
      label: "Email address",
      inputType: "email",
      autoComplete: "email",
      required: true,
    },
  ] as const satisfies readonly FormFieldDefinition<z.input<typeof resetSchema>>[],
  defaultValues: { email: "" },
};

const accountSchema = z.object({
  displayName: z.string().trim().min(2, "Enter at least two characters.").max(80),
  email: z.email("Enter a valid email address."),
  updates: z.boolean(),
});
const accountDefinition = {
  fields: [
    {
      type: "text",
      name: "displayName",
      label: "Display name",
      autoComplete: "name",
      required: true,
    },
    {
      type: "text",
      name: "email",
      label: "Email address",
      inputType: "email",
      autoComplete: "email",
      required: true,
    },
    {
      type: "checkbox",
      name: "updates",
      label: "Product updates",
      description: "Receive occasional product news.",
    },
  ] as const satisfies readonly FormFieldDefinition<z.input<typeof accountSchema>>[],
  defaultValues: { displayName: "Demo User", email: "demo@example.com", updates: false },
};

const workspaceSchema = z.object({
  name: z.string().trim().min(2, "Enter at least two characters.").max(80),
  slug: z
    .string()
    .trim()
    .min(3, "Enter at least three characters.")
    .max(50)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and single hyphens."),
  description: z.string().trim().max(280, "Keep the description within 280 characters."),
});
const workspaceDefinition = {
  fields: [
    {
      type: "text",
      name: "name",
      label: "Workspace name",
      autoComplete: "organization",
      required: true,
    },
    {
      type: "text",
      name: "slug",
      label: "Workspace slug",
      placeholder: "design-team",
      description: "Lowercase letters, numbers and hyphens.",
      required: true,
    },
    {
      type: "textarea",
      name: "description",
      label: "Description",
      placeholder: "What is this workspace for?",
      rows: 3,
    },
  ] as const satisfies readonly FormFieldDefinition<z.input<typeof workspaceSchema>>[],
  defaultValues: { name: "Design team", slug: "design-team", description: "" },
};

const configMetadata = {
  "sign-in": {
    title: "Sign in",
    description: "Email and password credentials with validation and pending state.",
    submit: "Sign in",
    pending: "Signing in…",
    success: "The local preview received a valid sign-in submission. No session was created.",
    resetOnSuccess: true,
    resetButton: false,
    schemaCode: `z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
  remember: z.boolean(),
})`,
  },
  "sign-up": {
    title: "Create account",
    description: "Registration with confirmed password and safe submission shape.",
    submit: "Create account",
    pending: "Creating account…",
    success: "The local preview received valid registration details. No account was created.",
    resetOnSuccess: true,
    resetButton: false,
    schemaCode: `z.object({
  name: z.string().trim().min(2, "Enter at least two characters.").max(80),
  email: z.email("Enter a valid email address."),
  password: z.string().min(8, "Use at least eight characters."),
  confirmPassword: z.string().min(1, "Confirm your password."),
}).refine(({ password, confirmPassword }) => password === confirmPassword, {
  path: ["confirmPassword"],
  message: "Passwords must match.",
}).transform(({ name, email, password }) => ({ name, email, password }))`,
  },
  "password-reset": {
    title: "Request password reset",
    description: "Email-based reset request with neutral acknowledgement.",
    submit: "Send reset link",
    pending: "Sending…",
    success: "If an account exists, a reset link would be sent. This preview sends nothing.",
    resetOnSuccess: true,
    resetButton: false,
    schemaCode: `z.object({ email: z.email("Enter a valid email address.") })`,
  },
  "account-settings": {
    title: "Account settings",
    description: "A profile editor with notification preference, validation and reset.",
    submit: "Save changes",
    pending: "Saving…",
    success: "Changes received by the local preview.",
    resetOnSuccess: false,
    resetButton: true,
    schemaCode: `z.object({
  displayName: z.string().trim().min(2, "Enter at least two characters.").max(80),
  email: z.email("Enter a valid email address."),
  updates: z.boolean(),
})`,
  },
  "workspace-setup": {
    title: "Workspace setup",
    description: "An organization or workspace setup form with a validated slug.",
    submit: "Create workspace",
    pending: "Creating workspace…",
    success: "Workspace details received by the local preview.",
    resetOnSuccess: false,
    resetButton: true,
    schemaCode: `z.object({
  name: z.string().trim().min(2, "Enter at least two characters.").max(80),
  slug: z.string().trim().min(3, "Enter at least three characters.").max(50)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and single hyphens."),
  description: z.string().trim().max(280, "Keep the description within 280 characters."),
})`,
  },
} as const satisfies Record<BlockKind, object>;

type ConfigDefinition<Input extends FieldValues, Output extends FieldValues> = {
  fields: readonly FormFieldDefinition<Input>[];
  defaultValues: FormKitProps<Input, Output>["defaultValues"];
};

function getConfiguredBlockCode<Input extends FieldValues, Output extends FieldValues>(
  kind: BlockKind,
  definition: ConfigDefinition<Input, Output>,
) {
  const example = configMetadata[kind];
  return `"use client";

import { FormKit } from "@/src/features/form-kit";
import { ConfiguredForm, type FormFieldDefinition, parseFormConfig } from "@/src/features/form-kit/config";
import { useId, useState } from "react";
import { z } from "zod";

const schema = ${example.schemaCode};
type Input = z.input<typeof schema>;

const definition = {
  fields: ${JSON.stringify(definition.fields, null, 2)},
  defaultValues: ${JSON.stringify(definition.defaultValues, null, 2)},
} as const satisfies {
  fields: readonly FormFieldDefinition<Input>[];
  defaultValues: Input;
};

// Simulate a transported JSON descriptor list. Never evaluate JSON as code.
// For real transported definitions, parse against the trusted local allowlist.
const fields = parseFormConfig<Input>(
  JSON.parse(JSON.stringify(definition.fields)),
  definition.fields,
);

export function ConfiguredBlock({ heading: Heading = "h2" }: { heading?: "h2" | "h3" | "h4" | "h5" | "h6" } = {}) {
  const headingId = useId();
  const [feedback, setFeedback] = useState("");

  return (
    <section aria-labelledby={headingId} className="mx-auto w-full ${example.resetButton ? "max-w-lg" : "max-w-sm"} rounded-lg border border-border bg-background p-4">
      <div className="mb-5 space-y-1.5">
        <Heading id={headingId} className="text-lg font-semibold">${example.title}</Heading>
        <p className="text-sm text-muted-foreground">${example.description}</p>
      </div>
      <ConfiguredForm
        fields={fields}
        schema={schema}
        defaultValues={definition.defaultValues}
        className="space-y-4"
        ${example.resetOnSuccess ? "resetOnSuccess" : ""}
        onSubmit={async () => {
          setFeedback("");
          // Local synthetic preview only. A real handler receives validated values.
          // Connect a trusted app callback; never log passwords or call an endpoint from JSON.
          await new Promise<void>((resolve) => setTimeout(resolve, 350));
          setFeedback(${JSON.stringify(example.success)});
        }}
      >
        <FormKit.Actions className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
          ${example.resetButton ? '<FormKit.Reset onClick={() => setFeedback("")}>Reset</FormKit.Reset>' : ""}
          <FormKit.Submit pendingChildren=${JSON.stringify(example.pending)}${example.resetButton ? "" : ' className="w-full"'}>
            ${example.submit}
          </FormKit.Submit>
        </FormKit.Actions>
      </ConfiguredForm>
      {feedback && <p role="status" className="mt-4 rounded-md border bg-secondary p-3 text-sm">{feedback}</p>}
    </section>
  );
}`;
}

function ConfiguredBlockPanel<Input extends FieldValues, Output extends FieldValues>({
  kind,
  schema,
  definition,
}: {
  kind: BlockKind;
  schema: z.ZodType<Output, Input>;
  definition: ConfigDefinition<Input, Output>;
}) {
  const localized = useFormKitLocalization();
  const headingId = useId();
  const [feedback, setFeedback] = useState("");
  const example = configMetadata[kind];
  const fields = parseFormConfig<Input>(
    JSON.parse(JSON.stringify(definition.fields)),
    definition.fields,
  );
  const code = getConfiguredBlockCode(kind, definition);

  return (
    <DocsPreview
      title={`${example.title}: object configuration`}
      code={code}
      filename={`configured-${kind}.tsx`}
      registryItems={["form-kit-config"]}
      consumerAliases
      sourceHref="/examples/blocks.tsx.txt"
      sourceLabel="Original block example source"
      agentPrompt={(selectedCode, alias) =>
        [
          `Recreate the object-based ${example.title} form using Feature Kit ConfiguredForm, not the JSX block registry entry.`,
          "Read https://feature-kits.vercel.app/api/docs/markdown/kits/form-kit/configuration and the block documentation. Preserve the project's existing shadcn UI and package manager.",
          `Selected copy target: ${alias === "workspace" ? "workspace packages" : alias === "source" ? "source-root alias" : "project-root alias"}.`,
          "Single app: register @feature-kit and install @feature-kit/form-kit-config (it declares Form Kit and Field Kit configuration dependencies). Use shadcn add --dry-run and do not overwrite existing UI.",
          "Monorepo: install @feature-kit/field-kit-config-workspace in the field-kit workspace, expose ./config and declare @features/field-kit as a dependency of form-kit. Install @feature-kit/form-kit-config-workspace in form-kit; expose ./config and add the form-kit workspace dependency in your consuming app. Adapt package imports to your actual names.",
          "Keep the Zod schema, trusted submission callback, authorization and any backend error mapping in application code. Only descriptors are JSON; never evaluate transported code, log credentials or derive an API endpoint from JSON.",
          "Check required fields, validation, pending duplicate-submit protection, reset/recovery, focus and responsive layout. Replace demo status feedback with the app's approved behavior.",
          selectedCode,
        ].join("\n\n")
      }
    >
      <section
        aria-labelledby={headingId}
        className={`@container/block mx-auto w-full ${example.resetButton ? "max-w-lg" : "max-w-sm"} rounded-lg border border-border bg-background p-4`}
      >
        <div className="mb-5 space-y-1.5">
          <h3 id={headingId} className="font-heading text-lg font-semibold tracking-tight">
            {localized.text(example.title)}
          </h3>
          <p className="text-sm text-muted-foreground">{localized.text(example.description)}</p>
        </div>
        <ConfiguredForm<Input, Output>
          fields={fields}
          schema={schema}
          defaultValues={definition.defaultValues}
          className="space-y-4"
          resetOnSuccess={example.resetOnSuccess}
          onSubmit={async () => {
            setFeedback("");
            await new Promise<void>((resolve) => setTimeout(resolve, 350));
            setFeedback(example.success);
          }}
        >
          <FormKit.Actions className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
            {example.resetButton && (
              <FormKit.Reset onClick={() => setFeedback("")}>Reset</FormKit.Reset>
            )}
            <FormKit.Submit
              pendingChildren={example.pending}
              {...(!example.resetButton ? { className: "w-full" } : {})}
            >
              {example.submit}
            </FormKit.Submit>
          </FormKit.Actions>
        </ConfiguredForm>
      </section>
      {feedback && (
        <p
          role="status"
          className="mx-auto mt-4 max-w-lg rounded-md border border-border bg-secondary p-3 text-sm text-foreground"
        >
          {feedback}
        </p>
      )}
    </DocsPreview>
  );
}

function ConfiguredBlockExample({ kind }: { kind: BlockKind }) {
  switch (kind) {
    case "sign-in":
      return (
        <ConfiguredBlockPanel kind={kind} schema={signInSchema} definition={signInDefinition} />
      );
    case "sign-up":
      return (
        <ConfiguredBlockPanel kind={kind} schema={signUpSchema} definition={signUpDefinition} />
      );
    case "password-reset":
      return <ConfiguredBlockPanel kind={kind} schema={resetSchema} definition={resetDefinition} />;
    case "account-settings":
      return (
        <ConfiguredBlockPanel kind={kind} schema={accountSchema} definition={accountDefinition} />
      );
    case "workspace-setup":
      return (
        <ConfiguredBlockPanel
          kind={kind}
          schema={workspaceSchema}
          definition={workspaceDefinition}
        />
      );
  }
}
