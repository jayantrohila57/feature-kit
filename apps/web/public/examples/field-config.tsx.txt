"use client";

import { TextField } from "@features/field-kit";
import {
  FieldConfig,
  type FieldDescriptor,
  type FieldValueOf,
  parseFieldDescriptor,
} from "@features/field-kit/config";
import { Button } from "@packages/ui/components/button";
import { useState } from "react";
import { DocsPreview } from "./preview.panel";

const heading = {
  type: "text",
  name: "heading",
  label: "Heading",
  placeholder: "Enter a title",
  maxLength: 60,
} as const satisfies FieldDescriptor;
const density = {
  type: "segmented",
  name: "density",
  label: "Display density",
  options: [
    { value: "compact", label: "Compact" },
    { value: "comfortable", label: "Comfortable" },
  ],
} as const satisfies FieldDescriptor;
const channels = {
  type: "toggle-group",
  name: "channels",
  label: "Notices",
  options: [
    { value: "updates", label: "Updates" },
    { value: "tips", label: "Tips" },
    { value: "reminders", label: "Reminders" },
  ],
} as const satisfies FieldDescriptor;
type Settings = {
  heading: FieldValueOf<typeof heading>;
  density: FieldValueOf<typeof density>;
  channels: FieldValueOf<typeof channels>;
  tagline: string;
};
const initial: Settings = {
  heading: "Reading list",
  density: "compact",
  channels: ["updates"],
  tagline: "Keep your next reads organized.",
};

function TypedConfiguration({ readOnly }: { readOnly: boolean }) {
  const [values, setValues] = useState(initial);
  const update = <K extends keyof Settings>(name: K, value: Settings[K]) =>
    setValues((previous) => ({ ...previous, [name]: value }));
  return (
    <div className="grid w-full gap-4">
      <FieldConfig
        field={heading}
        value={values.heading}
        onValueChange={(value) => update("heading", value)}
        readOnly={readOnly}
      />
      <FieldConfig
        field={density}
        value={values.density}
        onValueChange={(value) => update("density", value)}
        readOnly={readOnly}
      />
      <FieldConfig
        field={channels}
        value={values.channels}
        onValueChange={(value) => update("channels", value)}
        readOnly={readOnly}
      />
      <TextField
        name="tagline"
        label="Tagline (direct JSX)"
        value={values.tagline}
        onValueChange={(value) => update("tagline", value)}
        readOnly={readOnly}
      />
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => setValues(initial)}>
          Reset values
        </Button>
      </div>
      <pre className="overflow-auto whitespace-pre-wrap rounded-md border bg-muted p-3 text-xs">
        {JSON.stringify(values, null, 2)}
      </pre>
    </div>
  );
}

const jsonSource = JSON.stringify(heading, null, 2);
function JsonConfiguration() {
  const [source, setSource] = useState(jsonSource);
  const [descriptor, setDescriptor] = useState<Extract<FieldDescriptor, { type: "text" }>>(heading);
  const [value, setValue] = useState("Reading list");
  const [error, setError] = useState("");
  function apply() {
    try {
      const field = parseFieldDescriptor(JSON.parse(source));
      if (field.type !== "text" || field.name !== "heading")
        throw new TypeError("This preview only permits the heading text field.");
      setDescriptor(field);
      setError("");
    } catch (problem) {
      setError(
        problem instanceof SyntaxError
          ? "Enter valid JSON."
          : problem instanceof Error
            ? problem.message
            : "Invalid descriptor.",
      );
    }
  }
  return (
    <div className="grid w-full gap-4">
      <label className="grid gap-2 text-sm font-medium">
        Descriptor JSON
        <textarea
          className="min-h-48 w-full resize-y rounded-md border bg-background p-3 font-mono text-xs"
          value={source}
          onChange={(event) => setSource(event.target.value)}
          spellCheck={false}
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <Button onClick={apply}>Apply configuration</Button>
        <Button
          variant="outline"
          onClick={() => {
            setSource(jsonSource);
            setDescriptor(heading);
            setError("");
          }}
        >
          Reset configuration
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <FieldConfig field={descriptor} value={value} onValueChange={setValue} />
    </div>
  );
}

export function FieldConfigPreview({
  kind = "typed",
  state = "default",
}: {
  kind?: "typed" | "json";
  state?: "default" | "readOnly";
}) {
  const readOnly = kind === "typed" && state === "readOnly";
  return (
    <DocsPreview
      mobileFirst
      title={
        kind === "json"
          ? "Validate JSON configuration"
          : `Typed field configuration · ${readOnly ? "Read only" : "Default"}`
      }
      code={
        kind === "json"
          ? `const descriptor = parseFieldDescriptor(JSON.parse(source));
// Allowlist the known field and type before rendering.`
          : `const heading = {type: "text", name: "heading", label: "Heading"} as const satisfies FieldDescriptor;
<FieldConfig field={heading} value={value} onValueChange={setValue}${readOnly ? " readOnly" : ""} />`
      }
      sourceHref="/examples/field-config.tsx.txt"
      registryItems={["field-kit-config"]}
    >
      {kind === "json" ? <JsonConfiguration /> : <TypedConfiguration readOnly={readOnly} />}
    </DocsPreview>
  );
}
