"use client";

import { ShellKit, type ShellState, useShellKit } from "@features/shell-kit";
import { Button } from "@packages/ui/components/button";
import { useState } from "react";
import { DocsPreview } from "./preview.panel";

const example = `"use client";

import { ShellKit } from "@/src/features/shell-kit";

export function Workspace() {
  return (
    <ShellKit.Provider>
      <ShellKit.Sidebar header="Workspace" label="Workspace navigation">
        <button type="button">Overview</button>
        <button type="button">Settings</button>
      </ShellKit.Sidebar>
      <ShellKit.Inset>
        <ShellKit.Header title="Overview" actions={<button type="button">Refresh</button>} />
        <ShellKit.SecondaryHeader>Current workspace</ShellKit.SecondaryHeader>
        <ShellKit.Section title="Summary" description="Review your current status.">
          <ShellKit.State state="data">
            <p>Everything is up to date.</p>
          </ShellKit.State>
        </ShellKit.Section>
      </ShellKit.Inset>
    </ShellKit.Provider>
  );
}`;

function Navigation({ active, select }: { active: string; select: (next: string) => void }) {
  const { closeMobile } = useShellKit();
  return (
    <>
      {["Overview", "Settings"].map((name) => (
        <Button
          key={name}
          type="button"
          variant={active === name ? "secondary" : "ghost"}
          aria-current={active === name ? "page" : undefined}
          className="justify-start"
          onClick={() => {
            select(name);
            closeMobile();
          }}
        >
          {name}
        </Button>
      ))}
    </>
  );
}

export function ShellKitPreview() {
  const [active, setActive] = useState("Overview");
  const [state, setState] = useState<ShellState>("data");

  return (
    <DocsPreview
      title="Responsive workspace shell"
      code={example}
      filename="workspace.tsx"
      registryItems={["shell-kit"]}
      consumerAliases
      sourceHref="/examples/shell-kit.tsx.txt"
    >
      <ShellKit.Provider style={{ minHeight: 360 }} className="rounded-md border overflow-hidden">
        <ShellKit.Sidebar
          header={<span className="text-sm font-medium">Workspace</span>}
          label="Workspace navigation"
          footer={<span className="text-xs text-muted-foreground">Local demo</span>}
        >
          <Navigation active={active} select={setActive} />
        </ShellKit.Sidebar>
        <ShellKit.Inset as="div">
          <ShellKit.Header
            title={active}
            actions={
              <Button type="button" variant="ghost" onClick={() => setState("data")}>
                Reset
              </Button>
            }
          />
          <ShellKit.SecondaryHeader aria-label="Preview states">
            {(["data", "loading", "empty", "error"] as const).map((option) => (
              <Button
                key={option}
                type="button"
                variant={state === option ? "secondary" : "ghost"}
                aria-pressed={state === option}
                onClick={() => setState(option)}
              >
                {option}
              </Button>
            ))}
          </ShellKit.SecondaryHeader>
          <ShellKit.Section
            title="Summary"
            description="This region stays in the same layout during state changes."
          >
            <ShellKit.State
              state={state}
              style={{ minHeight: 140 }}
              error={
                <>
                  <p className="text-sm text-destructive">Unable to load summary.</p>
                  <Button type="button" variant="outline" onClick={() => setState("data")}>
                    Retry
                  </Button>
                </>
              }
            >
              <p className="text-sm">Everything is up to date.</p>
            </ShellKit.State>
          </ShellKit.Section>
        </ShellKit.Inset>
      </ShellKit.Provider>
    </DocsPreview>
  );
}
