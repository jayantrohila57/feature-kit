"use client";

import { ActionKit, type ActionToast, type ThemeMode } from "@features/action-kit";
import { BreadcrumbsKit } from "@features/breadcrumbs-kit";
import { AlertCircle, RefreshCw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DocsPreview } from "./preview.panel";

const breadcrumbsExample = `import { BreadcrumbsKit } from "@/src/features/breadcrumbs-kit";

<BreadcrumbsKit.Trail home={{ label: "Home", href: "/" }}
  items={[
    { id: "workspaces", label: "Workspaces", href: "/workspaces", count: 0, countLabel: "0 workspaces", badge: { label: "Beta", variant: "outline" } },
    { id: "project", label: "Project", href: "/project" },
    { id: "settings", label: "Settings", href: "/settings", count: 12, countLabel: "12 settings", badge: { label: "New" } },
    { id: "profile", label: "Profile" },
  ]}
/>`;
const actionExample = `import { ActionKit } from "@/src/features/action-kit";

<ActionKit.Group>
  <ActionKit.ThemeButton value={theme} onChange={setTheme} variant="icon" />
  <ActionKit.AccountAction href="/account" variant="full" />
  <ActionKit.SignOutButton action={{ label: "Sign out", onAction: signOut }} />
</ActionKit.Group>`;

export function BreadcrumbsKitPreview() {
  const [selected, setSelected] = useState("Select an ancestor");
  return (
    <DocsPreview
      title="Accessible breadcrumb trail"
      code={breadcrumbsExample}
      filename="breadcrumbs.tsx"
      registryItems={["breadcrumbs-kit"]}
      consumerAliases
    >
      <div className="grid min-w-0 gap-4 p-4">
        <BreadcrumbsKit.Trail
          home={{ label: "Home", href: "/" }}
          items={[
            {
              id: "workspaces",
              label: "Workspaces",
              href: "/workspaces",
              count: 0,
              countLabel: "0 workspaces",
              badge: { label: "Beta", variant: "outline" },
            },
            { id: "project", label: "Project", href: "/project" },
            {
              id: "settings",
              label: "Settings",
              href: "/settings",
              count: 12,
              countLabel: "12 settings",
              badge: { label: "New" },
            },
            { id: "profile", label: "Profile" },
          ]}
          onNavigate={(href) => setSelected(href)}
        />
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {selected}
        </p>
      </div>
    </DocsPreview>
  );
}

function feedback(loading: string, success: string, error: string): ActionToast {
  return {
    messages: { loading, success, error },
    track: (promise, messages) => {
      toast.promise(promise, messages);
    },
  };
}

export function ActionKitPreview() {
  const [theme, setTheme] = useState<ThemeMode>("system");
  const [result, setResult] = useState("Try any action");
  const action = {
    label: "Refresh",
    toast: feedback("Refreshing…", "Refreshed", "Refresh failed"),
    icon: <RefreshCw />,
    onAction: async () => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      setResult("Refreshed");
    },
  };
  const signOut = {
    label: "Sign out",
    toast: feedback("Signing out…", "Signed out (demo)", "Sign out failed"),
    onAction: async () => {
      await new Promise((resolve) => setTimeout(resolve, 600));
      setResult("Sign-out callback called (demo only)");
    },
    confirmation: {
      title: "Sign out?",
      description: "This is only a preview.",
      confirmLabel: "Sign out",
    },
  };
  return (
    <DocsPreview
      title="Icon and full action variants"
      code={actionExample}
      filename="actions.tsx"
      registryItems={["action-kit"]}
      consumerAliases
    >
      <div className="grid gap-4 p-4">
        {(["icon", "full"] as const).map((variant) => (
          <ActionKit.Group
            key={variant}
            label={variant === "icon" ? "Icon actions" : "Full actions"}
          >
            <ActionKit.ThemeButton
              value={theme}
              toast={feedback("Changing theme…", "Theme updated", "Theme failed")}
              onChange={(value) => {
                setTheme(value);
                setResult(`Theme: ${value}`);
              }}
              variant={variant}
            />
            <ActionKit.AccountMenu
              identity={{ name: "Demo user", initials: "DU" }}
              signOut={signOut}
              variant={variant}
            />
            <ActionKit.Button action={action} variant={variant} />
            <ActionKit.SignOutButton action={signOut} variant={variant} />
          </ActionKit.Group>
        ))}
        <ActionKit.Button
          action={{
            label: "Simulate failure",
            icon: <AlertCircle />,
            toast: feedback("Working…", "Completed", "Action failed"),
            onAction: async () => {
              await new Promise((resolve) => setTimeout(resolve, 600));
              throw new Error("Demo failure");
            },
          }}
        />
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {result}
        </p>
      </div>
    </DocsPreview>
  );
}
