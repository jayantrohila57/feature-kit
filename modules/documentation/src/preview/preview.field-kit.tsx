"use client";

import {
  CheckboxField,
  CheckboxGroupField,
  DateTimeField,
  type FieldBaseProps,
  FieldKit,
  NumberField,
  RadioField,
  SelectField,
  SwitchField,
  TextareaField,
  TextField,
  useFieldKit,
} from "@features/field-kit";
import { Button } from "@packages/ui/components/button";
import { cn } from "@packages/ui/lib/utils";
import { cloneElement, type ReactElement, useState } from "react";
import { DocsPreview } from "./preview.panel";

const choices = [
  { value: "design", label: "Design" },
  { value: "engineering", label: "Engineering" },
];

export function FieldKitPreview() {
  const filters = useFieldKit({
    defaultValues: { query: "", status: "all" as string | null, active: false },
  });
  return (
    <>
      <FieldKit>
        <TextField
          {...filters.bind("query")}
          type="search"
          label="Search"
          placeholder="Search projects"
        />
        <SelectField
          {...filters.bind("status")}
          label="Status"
          options={[
            { value: "all", label: "All" },
            { value: "open", label: "Open" },
            { value: "closed", label: "Closed" },
          ]}
        />
        <SwitchField {...filters.bind("active")} label="Only active projects" />
      </FieldKit>
      <Button
        type="button"
        variant="outline"
        className="mt-3"
        onClick={() => filters.setValues({ query: "", status: "all", active: false })}
      >
        Clear filters
      </Button>
      <output
        aria-live="polite"
        className="mt-4 block whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
      >
        {JSON.stringify(filters.values, null, 2)}
      </output>
    </>
  );
}

const states = [
  { key: "default", label: "Default", props: {}, code: "" },
  { key: "disabled", label: "Disabled", props: { disabled: true }, code: " disabled" },
  { key: "readOnly", label: "Read only", props: { readOnly: true }, code: " readOnly" },
  { key: "loading", label: "Loading", props: { loading: true }, code: " loading" },
  {
    key: "error",
    label: "Error",
    props: { error: "Review this value." },
    code: ' error="Review this value."',
  },
  { key: "required", label: "Required", props: { required: true }, code: " required" },
] as const satisfies readonly {
  key: string;
  label: string;
  props: Partial<FieldBaseProps>;
  code: string;
}[];

const demos = {
  text: {
    title: "Text field",
    code: '<TextField label="Email" type="email" placeholder="hello@example.com" description="Uses a native email input." />',
    content: (
      <TextField
        label="Email"
        type="email"
        placeholder="hello@example.com"
        description="Uses a native email input."
      />
    ),
  },
  number: {
    title: "Number field",
    code: '<NumberField label="Seats" min={1} max={50} step={1} defaultValue={3} />',
    content: <NumberField label="Seats" min={1} max={50} step={1} defaultValue={3} />,
  },
  textarea: {
    title: "Textarea field",
    code: '<TextareaField label="Notes" rows={3} maxLength={240} placeholder="Add a note…" />',
    content: <TextareaField label="Notes" rows={3} maxLength={240} placeholder="Add a note…" />,
  },
  checkbox: {
    title: "Checkbox field",
    code: '<CheckboxField label="Accept terms" defaultValue={false} description="This demo does not submit anything." />',
    content: (
      <CheckboxField
        label="Accept terms"
        description="This demo does not submit anything."
        defaultValue={false}
      />
    ),
  },
  switch: {
    title: "Switch field",
    code: '<SwitchField label="Notifications" defaultValue={true} />',
    content: <SwitchField label="Notifications" defaultValue={true} />,
  },
  select: {
    title: "Select field",
    code: '<SelectField label="Department" options={[{ value: "design", label: "Design" }, { value: "engineering", label: "Engineering" }]} defaultValue="design" />',
    content: <SelectField label="Department" options={choices} defaultValue="design" />,
  },
  radio: {
    title: "Radio field",
    code: '<RadioField label="Department" options={[{ value: "design", label: "Design" }, { value: "engineering", label: "Engineering" }]} defaultValue="design" />',
    content: <RadioField label="Department" options={choices} defaultValue="design" />,
  },
  "date-time": {
    title: "Date field",
    code: '<DateTimeField label="Start date" type="date" min="2026-01-01" defaultValue="2026-06-15" />',
    content: (
      <DateTimeField label="Start date" type="date" min="2026-01-01" defaultValue="2026-06-15" />
    ),
  },
  time: {
    title: "Time field",
    code: '<DateTimeField label="Opening time" type="time" step={900} defaultValue="09:00" />',
    content: <DateTimeField label="Opening time" type="time" step={900} defaultValue="09:00" />,
  },
  "datetime-local": {
    title: "Local date and time field",
    code: '<DateTimeField label="Scheduled meeting" type="datetime-local" defaultValue="2026-06-15T09:30" />',
    content: (
      <DateTimeField
        label="Scheduled meeting"
        type="datetime-local"
        defaultValue="2026-06-15T09:30"
      />
    ),
  },
  "checkbox-group": {
    title: "Checkbox group field",
    code: '<CheckboxGroupField label="Notification channels" options={[{ value: "email", label: "Email", description: "Activity summary" }, { value: "push", label: "Push notifications" }, { value: "sms", label: "SMS", disabled: true }]} defaultValue={["email"]} />',
    content: (
      <CheckboxGroupField
        label="Notification channels"
        options={[
          { value: "email", label: "Email", description: "Activity summary" },
          { value: "push", label: "Push notifications" },
          { value: "sms", label: "SMS", disabled: true },
        ]}
        defaultValue={["email"]}
      />
    ),
  },
} satisfies Record<string, { title: string; code: string; content: ReactElement<FieldBaseProps> }>;

export function BasicFieldPreview({ kind }: { kind: keyof typeof demos }) {
  const entry = demos[kind];
  const [state, setState] = useState<(typeof states)[number]["key"]>("default");
  const selected = states.find((option) => option.key === state) ?? states[0];
  return (
    <DocsPreview
      mobileFirst
      registryItems={[
        kind === "time" || kind === "datetime-local" ? "field-date-time" : `field-${kind}`,
      ]}
      title={entry.title}
      code={entry.code.replace(/\s*\/>$/, `${selected.code} />`)}
    >
      <fieldset className="mb-4 grid grid-cols-2 gap-px border border-border bg-border @lg/preview:grid-cols-3">
        <legend className="sr-only">Field state</legend>
        {states.map((option) => (
          <Button
            key={option.key}
            type="button"
            variant="ghost"
            className={cn(
              "min-w-0 rounded-none bg-background",
              state === option.key && "bg-primary/10 text-link",
            )}
            aria-pressed={state === option.key}
            onClick={() => setState(option.key)}
          >
            {option.label}
          </Button>
        ))}
      </fieldset>
      {cloneElement(entry.content, selected.props)}
    </DocsPreview>
  );
}

export function FieldGroupPreview() {
  return (
    <DocsPreview
      mobileFirst
      registryItems={["field-kit"]}
      title="Interactive filter group"
      code={`const filters = useFieldKit({
  defaultValues: { query: "", status: "all" as string | null, active: false },
})

<FieldKit>
  <TextField {...filters.bind("query")} type="search" label="Search" />
  <SelectField {...filters.bind("status")} label="Status" options={options} />
  <SwitchField {...filters.bind("active")} label="Only active projects" />
</FieldKit>
<Button type="button" onClick={() => filters.setValues({ query: "", status: "all", active: false })}>
  Clear filters
</Button>`}
    >
      <FieldKitPreview />
    </DocsPreview>
  );
}
