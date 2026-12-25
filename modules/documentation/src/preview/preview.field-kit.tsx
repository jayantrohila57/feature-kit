"use client";

import {
  CheckboxField,
  FieldKit,
  NumberField,
  RadioField,
  SelectField,
  SwitchField,
  TextareaField,
  TextField,
  useFieldKit,
} from "@features/field-kit";
import type { ReactNode } from "react";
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
      <output
        aria-live="polite"
        className="mt-4 block whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs"
      >
        {JSON.stringify(filters.values, null, 2)}
      </output>
    </>
  );
}

const demos = {
  text: {
    title: "Text field",
    code: '<TextField label="Email" type="email" placeholder="hello@example.com" />',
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
    code: '<CheckboxField label="Accept terms" defaultValue={false} />',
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
} satisfies Record<string, { title: string; code: string; content: ReactNode }>;

export function BasicFieldPreview({ kind }: { kind: keyof typeof demos }) {
  const entry = demos[kind];
  return (
    <DocsPreview title={entry.title} code={entry.code}>
      {entry.content}
    </DocsPreview>
  );
}

export function FieldGroupPreview() {
  return (
    <DocsPreview
      title="Interactive filter group"
      code={`const filters = useFieldKit({
  defaultValues: { query: "", status: "all" as string | null, active: false },
})

<FieldKit>
  <TextField {...filters.bind("query")} type="search" label="Search" />
  <SelectField {...filters.bind("status")} label="Status" options={options} />
  <SwitchField {...filters.bind("active")} label="Only active projects" />
</FieldKit>`}
    >
      <FieldKitPreview />
    </DocsPreview>
  );
}
