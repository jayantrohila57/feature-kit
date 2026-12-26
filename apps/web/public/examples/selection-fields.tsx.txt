"use client";

import {
  SearchableMultiSelectField,
  type SearchableOption,
  SearchableSelectField,
  SegmentedField,
  ToggleGroupField,
} from "@features/field-kit";
import { useState } from "react";
import { DocsPreview } from "./preview.panel";

const choiceOptions: SearchableOption[] = [
  {
    value: "maple",
    label: "Maple",
    description: "Warm amber",
    group: "Nature",
    keywords: ["orange"],
  },
  { value: "sage", label: "Sage", description: "Muted green", group: "Nature" },
  { value: "ocean", label: "Ocean", description: "Deep blue", group: "Water" },
  { value: "glacier", label: "Glacier", description: "Pale blue", group: "Water", disabled: true },
];

const viewOptions = [
  { value: "grid", label: "Grid" },
  { value: "list", label: "List" },
  { value: "compact", label: "Compact", disabled: true },
];

const toggleOptions = [
  { value: "captions", label: "Captions" },
  { value: "autoplay", label: "Autoplay" },
  { value: "loop", label: "Loop" },
];

type SelectionKind =
  "searchable" | "searchable-multiple" | "creatable" | "segmented" | "toggle-group";

const baseStates = ["Default", "Disabled", "Read only", "Loading", "Error", "Required"] as const;
const searchStates = [...baseStates, "Empty options", "Options error"] as const;
type FieldState = (typeof searchStates)[number];

const labels: Record<SelectionKind, string> = {
  searchable: "Searchable single selection",
  "searchable-multiple": "Searchable multiple selection",
  creatable: "Creatable selection",
  segmented: "Exclusive segmented control",
  "toggle-group": "Multiple toggle group",
};

function PreviewState({ kind, state }: { kind: SelectionKind; state: FieldState }) {
  const [single, setSingle] = useState<string | null>(null);
  const [multiple, setMultiple] = useState<string[]>([]);
  const common = {
    disabled: state === "Disabled",
    readOnly: state === "Read only",
    loading: state === "Loading",
    error: state === "Error" ? "Review this selection." : undefined,
    required: state === "Required",
  };
  const searching = {
    options: state === "Empty options" || state === "Options error" ? [] : choiceOptions,
    optionsError: state === "Options error" ? "Options unavailable. Try again." : undefined,
  };
  const isMultiple = kind === "searchable-multiple" || kind === "toggle-group";

  return (
    <>
      {kind === "searchable" || kind === "creatable" ? (
        <SearchableSelectField
          label={kind === "creatable" ? "Add a color" : "Accent color"}
          value={single}
          onValueChange={setSingle}
          allowCreate={kind === "creatable"}
          {...searching}
          {...common}
        />
      ) : kind === "searchable-multiple" ? (
        <SearchableMultiSelectField
          label="Accent colors"
          value={multiple}
          onValueChange={setMultiple}
          {...searching}
          {...common}
        />
      ) : kind === "segmented" ? (
        <SegmentedField
          label="Display mode"
          options={viewOptions}
          value={single}
          onValueChange={setSingle}
          {...common}
        />
      ) : (
        <ToggleGroupField
          label="Playback options"
          options={toggleOptions}
          value={multiple}
          onValueChange={setMultiple}
          {...common}
        />
      )}
      <output
        aria-live="polite"
        className="mt-3 block rounded-md bg-secondary p-2 font-mono text-xs"
      >
        {JSON.stringify(isMultiple ? multiple : single)}
      </output>
    </>
  );
}

const sharedChoices = `const colors = [
  { value: "maple", label: "Maple", description: "Warm amber", group: "Nature", keywords: ["orange"] },
  { value: "sage", label: "Sage", description: "Muted green", group: "Nature" },
  { value: "ocean", label: "Ocean", description: "Deep blue", group: "Water" },
  { value: "glacier", label: "Glacier", description: "Pale blue", group: "Water", disabled: true },
]`;

const examples: Record<SelectionKind, string> = {
  searchable: `${sharedChoices}
<SearchableSelectField label="Accent color" options={colors} value={color} onValueChange={setColor} />`,
  "searchable-multiple": `${sharedChoices}
<SearchableMultiSelectField label="Accent colors" options={colors} value={colorsSelected} onValueChange={setColorsSelected} />`,
  creatable: `${sharedChoices}
<SearchableSelectField label="Add a color" options={colors} value={color} onValueChange={setColor}
  allowCreate />`,
  segmented: `const views = [{ value: "grid", label: "Grid" }, { value: "list", label: "List" },
  { value: "compact", label: "Compact", disabled: true }]
<SegmentedField label="Display mode" options={views} value={view} onValueChange={setView} />`,
  "toggle-group": `const features = [{ value: "captions", label: "Captions" }, { value: "autoplay", label: "Autoplay" },
  { value: "loop", label: "Loop" }]
<ToggleGroupField label="Playback options" options={features} value={enabled} onValueChange={setEnabled} />`,
};

const stateProps: Record<FieldState, string> = {
  Default: "",
  Disabled: " disabled",
  "Read only": " readOnly",
  Loading: " loading",
  Error: ' error="Review this selection."',
  Required: " required",
  "Empty options": "",
  "Options error": ' optionsError="Options unavailable. Try again."',
};

export function SelectionFieldPreview({
  kind,
  state = "Default",
}: {
  kind: SelectionKind;
  state?: FieldState;
}) {
  const searchable = kind !== "segmented" && kind !== "toggle-group";
  const states: readonly FieldState[] = searchable ? searchStates : baseStates;
  const selected = states.includes(state) ? state : "Default";
  const optionsCode =
    selected === "Empty options" || selected === "Options error"
      ? examples[kind].replace("options={colors}", "options={[]}")
      : examples[kind];
  return (
    <DocsPreview
      mobileFirst
      registryItems={[
        kind === "segmented" || kind === "toggle-group"
          ? "field-toggle-group"
          : "field-searchable-select",
      ]}
      title={`${labels[kind]} · ${selected}`}
      code={optionsCode.replace(/\s*\/>$/, `${stateProps[selected]} />`)}
    >
      <PreviewState kind={kind} state={selected} />
    </DocsPreview>
  );
}
