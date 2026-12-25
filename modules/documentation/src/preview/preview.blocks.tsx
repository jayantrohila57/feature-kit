"use client";

import {
  AccountSettingsBlock,
  PasswordResetBlock,
  SignInBlock,
  SignUpBlock,
  WorkspaceSetupBlock,
} from "@features/blocks";
import { useState } from "react";
import { blockSources } from "./preview.blocks.source.generated";
import { DocsPreview } from "./preview.panel";

export type BlockKind = keyof typeof blockSources;

function getBlockPrompt(kind: BlockKind) {
  return [
    "Install the Feature Kit block into my existing application. Use the existing React and shadcn configuration, theme, routing, API, and authentication provider.",
    `For a single app, inspect and install @feature-kit/block-${kind} with the configured Feature Kit registry.`,
    "For a monorepo, install and reuse the Field Kit and Form Kit workspaces separately, expose their public exports, and declare workspace dependencies in the blocks package. Then install the -workspace block variant. Adjust only the import adapters if package names differ.",
    "Connect the required onSubmit callback to the application's trusted backend. Keep authorization, rate limits, password policies, sessions and persistence outside the block. Do not invent a backend or log credentials.",
    "Check keyboard interaction, accessible error and pending states, and responsive layout.",
    "Canonical block source:",
    blockSources[kind],
  ].join("\n\n");
}

export function BlockPreview({ kind }: { kind: BlockKind }) {
  const [feedback, setFeedback] = useState("");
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
