"use client";

import { Button } from "@packages/ui/components/button";
import { Checkbox } from "@packages/ui/components/checkbox";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@packages/ui/components/combobox";
import { Field, FieldDescription, FieldError, FieldLabel } from "@packages/ui/components/field";
import { Input } from "@packages/ui/components/input";
import { RadioGroup, RadioGroupItem } from "@packages/ui/components/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@packages/ui/components/select";
import { Skeleton } from "@packages/ui/components/skeleton";
import { Switch } from "@packages/ui/components/switch";
import { Textarea } from "@packages/ui/components/textarea";
import { ToggleGroup, ToggleGroupItem } from "@packages/ui/components/toggle-group";
import { useId, useState } from "react";
import { useDocsDemoText } from "../localization/docs-localization";
import { DocsPreview } from "./preview.panel";

function FieldDemo() {
  const t = useDocsDemoText();
  const id = useId();
  const [label, setLabel] = useState("");
  const invalid = label.length > 0 && label.trim().length < 3;

  return (
    <Field data-invalid={invalid || undefined}>
      <FieldLabel htmlFor={id}>{t("Display label")}</FieldLabel>
      <Input
        id={id}
        value={label}
        onChange={(event) => setLabel(event.currentTarget.value)}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-hint ${id}-error` : `${id}-hint`}
      />
      <FieldDescription id={`${id}-hint`}>Use at least three characters.</FieldDescription>
      {invalid ? <FieldError id={`${id}-error`}>Enter a longer label.</FieldError> : null}
    </Field>
  );
}

function SkeletonDemo() {
  const t = useDocsDemoText();
  const [loading, setLoading] = useState(true);
  return (
    <div className="space-y-3">
      <div aria-busy={loading} className="min-h-16 space-y-2 border border-border p-2">
        {loading ? (
          <>
            <Skeleton aria-hidden="true" className="h-3 w-24" />
            <Skeleton aria-hidden="true" className="h-7 w-full" />
          </>
        ) : (
          <>
            <p className="text-xs font-medium">{t("Display label")}</p>
            <p className="h-7 border border-input px-2 py-1 text-sm">{t("Example value")}</p>
          </>
        )}
      </div>
      <p role="status" className="text-xs text-muted-foreground">
        {loading ? "Loading field…" : "Field ready."}
      </p>
      <Button type="button" variant="outline" onClick={() => setLoading((value) => !value)}>
        {loading ? "Show loaded value" : "Show loading state"}
      </Button>
    </div>
  );
}

function InputDemo() {
  const id = useId();
  const [query, setQuery] = useState("");
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-xs font-medium">
        Search notes
      </label>
      <Input
        id={id}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.currentTarget.value)}
        placeholder="Type a query"
      />
      <output className="block text-xs text-muted-foreground">Current query: {query || "—"}</output>
    </div>
  );
}

function TextareaDemo() {
  const id = useId();
  const [note, setNote] = useState("");
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-xs font-medium">
        Short note
      </label>
      <Textarea
        id={id}
        rows={3}
        maxLength={120}
        value={note}
        aria-describedby={`${id}-count`}
        onChange={(event) => setNote(event.currentTarget.value)}
      />
      <p id={`${id}-count`} className="text-xs text-muted-foreground">
        {note.length}/120 characters
      </p>
    </div>
  );
}

function CheckboxDemo() {
  const id = useId();
  const [checked, setChecked] = useState(false);
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Checkbox id={id} checked={checked} onCheckedChange={setChecked} />
        <label htmlFor={id} className="text-xs font-medium">
          Include archived items
        </label>
      </div>
      <output className="block text-xs text-muted-foreground">
        {checked ? "Archived items included" : "Archived items hidden"}
      </output>
    </div>
  );
}

function SwitchDemo() {
  const id = useId();
  const [enabled, setEnabled] = useState(true);
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Switch id={id} checked={enabled} onCheckedChange={setEnabled} />
        <label htmlFor={id} className="text-xs font-medium">
          Compact layout
        </label>
      </div>
      <output className="block text-xs text-muted-foreground">
        Compact layout: {enabled ? "on" : "off"}
      </output>
    </div>
  );
}

function SelectDemo() {
  const t = useDocsDemoText();
  const options = [
    { value: "small", label: "Small" },
    { value: "medium", label: "Medium" },
    { value: "large", label: "Large" },
  ];
  const [size, setSize] = useState<string | null>("medium");
  return (
    <div className="space-y-2">
      <Select<string> items={options} value={size} onValueChange={setSize}>
        <SelectTrigger aria-label="Choose display size" className="w-full">
          <SelectValue placeholder={t("Choose size")} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <output className="block text-xs text-muted-foreground">Selected: {size ?? "—"}</output>
    </div>
  );
}

function RadioGroupDemo() {
  const id = useId();
  const [density, setDensity] = useState("comfortable");
  return (
    <fieldset className="space-y-2">
      <legend id={`${id}-label`} className="text-xs font-medium">
        Reading density
      </legend>
      <RadioGroup
        aria-labelledby={`${id}-label`}
        value={density}
        onValueChange={(value) => {
          if (typeof value === "string") setDensity(value);
        }}
      >
        {["compact", "comfortable"].map((value) => (
          <div key={value} className="flex items-center gap-2">
            <RadioGroupItem id={`${id}-${value}`} value={value} />
            <label htmlFor={`${id}-${value}`} className="text-xs capitalize">
              {value}
            </label>
          </div>
        ))}
      </RadioGroup>
      <output className="block text-xs text-muted-foreground">Selected: {density}</output>
    </fieldset>
  );
}

function ComboboxDemo() {
  const t = useDocsDemoText();
  const colors = ["Slate", "Indigo", "Amber", "Emerald"];
  const [color, setColor] = useState<string | null>(null);
  return (
    <div className="space-y-2">
      <Combobox<string> items={colors} value={color} onValueChange={setColor}>
        <ComboboxInput
          aria-label="Search colors"
          showTrigger={false}
          placeholder={t("Search colors…")}
          className="w-full"
        />
        <ComboboxContent>
          <ComboboxEmpty>{t("No matching colors.")}</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <output className="block text-xs text-muted-foreground">Selected: {color ?? "—"}</output>
    </div>
  );
}

function ButtonDemo() {
  const [count, setCount] = useState(0);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={() => setCount((value) => value + 1)}>
          Add one
        </Button>
        <Button type="button" variant="outline" disabled={count === 0} onClick={() => setCount(0)}>
          Reset
        </Button>
      </div>
      <output className="block text-xs text-muted-foreground">Count: {count}</output>
    </div>
  );
}

function ToggleGroupDemo() {
  const [selected, setSelected] = useState<string[]>(["grid"]);
  return (
    <div className="space-y-2">
      <ToggleGroup
        aria-label="Visible layout guides"
        multiple
        value={selected}
        onValueChange={setSelected}
        variant="outline"
        spacing={0}
      >
        <ToggleGroupItem type="button" value="grid">
          Grid
        </ToggleGroupItem>
        <ToggleGroupItem type="button" value="guides">
          Guides
        </ToggleGroupItem>
        <ToggleGroupItem type="button" value="labels">
          Labels
        </ToggleGroupItem>
      </ToggleGroup>
      <output className="block text-xs text-muted-foreground">
        Selected: {selected.join(", ") || "none"}
      </output>
    </div>
  );
}

const examples = {
  field: {
    title: "Field",
    component: FieldDemo,
    code: '"use client";\n\nimport { useId, useState } from "react";\nimport { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";\nimport { Input } from "@/components/ui/input";\n\nexport function FieldDemo() {\n  const id = useId();\n  const [label, setLabel] = useState("");\n  const invalid = label.length > 0 && label.trim().length < 3;\n\n  return (\n    <Field data-invalid={invalid || undefined}>\n      <FieldLabel htmlFor={id}>Display label</FieldLabel>\n      <Input\n        id={id}\n        value={label}\n        onChange={(event) => setLabel(event.currentTarget.value)}\n        aria-invalid={invalid || undefined}\n        aria-describedby={invalid ? id + "-hint " + id + "-error" : id + "-hint"}\n      />\n      <FieldDescription id={id + "-hint"}>Use at least three characters.</FieldDescription>\n      {invalid ? <FieldError id={id + "-error"}>Enter a longer label.</FieldError> : null}\n    </Field>\n  );\n}',
    dependencies: ["field", "input"],
  },
  skeleton: {
    title: "Skeleton",
    component: SkeletonDemo,
    code: '"use client";\n\nimport { useState } from "react";\nimport { Button } from "@/components/ui/button";\nimport { Skeleton } from "@/components/ui/skeleton";\n\nexport function SkeletonDemo() {\n  const [loading, setLoading] = useState(true);\n  return (\n    <div className="space-y-3">\n      <div aria-busy={loading} className="min-h-16 space-y-2 border border-border p-2">\n        {loading ? (\n          <>\n            <Skeleton aria-hidden="true" className="h-3 w-24" />\n            <Skeleton aria-hidden="true" className="h-7 w-full" />\n          </>\n        ) : (\n          <>\n            <p className="text-xs font-medium">Display label</p>\n            <p className="h-7 border border-input px-2 py-1 text-sm">Example value</p>\n          </>\n        )}\n      </div>\n      <p role="status" className="text-xs text-muted-foreground">\n        {loading ? "Loading field…" : "Field ready."}\n      </p>\n      <Button type="button" variant="outline" onClick={() => setLoading((value) => !value)}>\n        {loading ? "Show loaded value" : "Show loading state"}\n      </Button>\n    </div>\n  );\n}',
    dependencies: ["skeleton", "button"],
  },
  input: {
    title: "Input",
    component: InputDemo,
    code: '"use client";\n\nimport { useId, useState } from "react";\nimport { Input } from "@/components/ui/input";\n\nexport function InputDemo() {\n  const id = useId();\n  const [query, setQuery] = useState("");\n  return (\n    <div className="space-y-2">\n      <label htmlFor={id} className="text-xs font-medium">Search notes</label>\n      <Input\n        id={id}\n        type="search"\n        value={query}\n        onChange={(event) => setQuery(event.currentTarget.value)}\n        placeholder="Type a query"\n      />\n      <output className="block text-xs text-muted-foreground">Current query: {query || "—"}</output>\n    </div>\n  );\n}',
    dependencies: ["input"],
  },
  textarea: {
    title: "Textarea",
    component: TextareaDemo,
    code: '"use client";\n\nimport { useId, useState } from "react";\nimport { Textarea } from "@/components/ui/textarea";\n\nexport function TextareaDemo() {\n  const id = useId();\n  const [note, setNote] = useState("");\n  return (\n    <div className="space-y-2">\n      <label htmlFor={id} className="text-xs font-medium">Short note</label>\n      <Textarea\n        id={id}\n        rows={3}\n        maxLength={120}\n        value={note}\n        aria-describedby={id + "-count"}\n        onChange={(event) => setNote(event.currentTarget.value)}\n      />\n      <p id={id + "-count"} className="text-xs text-muted-foreground">{note.length}/120 characters</p>\n    </div>\n  );\n}',
    dependencies: ["textarea"],
  },
  checkbox: {
    title: "Checkbox",
    component: CheckboxDemo,
    code: '"use client";\n\nimport { useId, useState } from "react";\nimport { Checkbox } from "@/components/ui/checkbox";\n\nexport function CheckboxDemo() {\n  const id = useId();\n  const [checked, setChecked] = useState(false);\n  return (\n    <div className="space-y-2">\n      <div className="flex items-center gap-2">\n        <Checkbox id={id} checked={checked} onCheckedChange={setChecked} />\n        <label htmlFor={id} className="text-xs font-medium">Include archived items</label>\n      </div>\n      <output className="block text-xs text-muted-foreground">\n        {checked ? "Archived items included" : "Archived items hidden"}\n      </output>\n    </div>\n  );\n}',
    dependencies: ["checkbox"],
  },
  switch: {
    title: "Switch",
    component: SwitchDemo,
    code: '"use client";\n\nimport { useId, useState } from "react";\nimport { Switch } from "@/components/ui/switch";\n\nexport function SwitchDemo() {\n  const id = useId();\n  const [enabled, setEnabled] = useState(true);\n  return (\n    <div className="space-y-2">\n      <div className="flex items-center gap-2">\n        <Switch id={id} checked={enabled} onCheckedChange={setEnabled} />\n        <label htmlFor={id} className="text-xs font-medium">Compact layout</label>\n      </div>\n      <output className="block text-xs text-muted-foreground">\n        Compact layout: {enabled ? "on" : "off"}\n      </output>\n    </div>\n  );\n}',
    dependencies: ["switch"],
  },
  select: {
    title: "Select",
    component: SelectDemo,
    code: '"use client";\n\nimport { useState } from "react";\nimport { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";\n\nexport function SelectDemo() {\n  const options = [\n    { value: "small", label: "Small" },\n    { value: "medium", label: "Medium" },\n    { value: "large", label: "Large" },\n  ];\n  const [size, setSize] = useState<string | null>("medium");\n  return (\n    <div className="space-y-2">\n      <Select<string> items={options} value={size} onValueChange={setSize}>\n        <SelectTrigger aria-label="Choose display size" className="w-full">\n          <SelectValue placeholder="Choose size" />\n        </SelectTrigger>\n        <SelectContent>\n          {options.map((option) => (\n            <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>\n          ))}\n        </SelectContent>\n      </Select>\n      <output className="block text-xs text-muted-foreground">Selected: {size ?? "—"}</output>\n    </div>\n  );\n}',
    dependencies: ["select"],
  },
  "radio-group": {
    title: "Radio Group",
    component: RadioGroupDemo,
    code: '"use client";\n\nimport { useId, useState } from "react";\nimport { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";\n\nexport function RadioGroupDemo() {\n  const id = useId();\n  const [density, setDensity] = useState("comfortable");\n  return (\n    <fieldset className="space-y-2">\n      <legend id={id + "-label"} className="text-xs font-medium">Reading density</legend>\n      <RadioGroup\n        aria-labelledby={id + "-label"}\n        value={density}\n        onValueChange={(value) => { if (typeof value === "string") setDensity(value); }}\n      >\n        {["compact", "comfortable"].map((value) => (\n          <div key={value} className="flex items-center gap-2">\n            <RadioGroupItem id={id + "-" + value} value={value} />\n            <label htmlFor={id + "-" + value} className="text-xs capitalize">{value}</label>\n          </div>\n        ))}\n      </RadioGroup>\n      <output className="block text-xs text-muted-foreground">Selected: {density}</output>\n    </fieldset>\n  );\n}',
    dependencies: ["radio-group"],
  },
  combobox: {
    title: "Combobox",
    component: ComboboxDemo,
    code: '"use client";\n\nimport { useState } from "react";\nimport { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox";\n\nexport function ComboboxDemo() {\n  const colors = ["Slate", "Indigo", "Amber", "Emerald"];\n  const [color, setColor] = useState<string | null>(null);\n  return (\n    <div className="space-y-2">\n      <Combobox<string> items={colors} value={color} onValueChange={setColor}>\n        <ComboboxInput aria-label="Search colors" showTrigger={false} placeholder="Search colors…" className="w-full" />\n        <ComboboxContent>\n          <ComboboxEmpty>No matching colors.</ComboboxEmpty>\n          <ComboboxList>\n            {(item: string) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>}\n          </ComboboxList>\n        </ComboboxContent>\n      </Combobox>\n      <output className="block text-xs text-muted-foreground">Selected: {color ?? "—"}</output>\n    </div>\n  );\n}',
    dependencies: ["combobox"],
  },
  button: {
    title: "Button",
    component: ButtonDemo,
    code: '"use client";\n\nimport { useState } from "react";\nimport { Button } from "@/components/ui/button";\n\nexport function ButtonDemo() {\n  const [count, setCount] = useState(0);\n  return (\n    <div className="space-y-2">\n      <div className="flex flex-wrap gap-2">\n        <Button type="button" onClick={() => setCount((value) => value + 1)}>Add one</Button>\n        <Button type="button" variant="outline" disabled={count === 0} onClick={() => setCount(0)}>Reset</Button>\n      </div>\n      <output className="block text-xs text-muted-foreground">Count: {count}</output>\n    </div>\n  );\n}',
    dependencies: ["button"],
  },
  "toggle-group": {
    title: "Toggle Group",
    component: ToggleGroupDemo,
    code: '"use client";\n\nimport { useState } from "react";\nimport { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";\n\nexport function ToggleGroupDemo() {\n  const [selected, setSelected] = useState<string[]>(["grid"]);\n  return (\n    <div className="space-y-2">\n      <ToggleGroup\n        aria-label="Visible layout guides"\n        multiple\n        value={selected}\n        onValueChange={setSelected}\n        variant="outline"\n        spacing={0}\n      >\n        <ToggleGroupItem type="button" value="grid">Grid</ToggleGroupItem>\n        <ToggleGroupItem type="button" value="guides">Guides</ToggleGroupItem>\n        <ToggleGroupItem type="button" value="labels">Labels</ToggleGroupItem>\n      </ToggleGroup>\n      <output className="block text-xs text-muted-foreground">\n        Selected: {selected.join(", ") || "none"}\n      </output>\n    </div>\n  );\n}',
    dependencies: ["toggle-group"],
  },
} as const;

export function ComponentPreview({ kind }: { kind: keyof typeof examples }) {
  const entry = examples[kind];
  const Demo = entry.component;
  const items = entry.dependencies.join(" ");
  const agentPrompt = [
    `Implement the ${entry.title} example in my existing React or Next.js project.`,
    `Read https://feature-kits.vercel.app/api/docs/markdown/components/${kind} and https://ui.shadcn.com/docs/components/base/${kind}.`,
    "This is an upstream Base UI-compatible shadcn component, not a Feature Kit registry item. Preserve local component customizations and design tokens.",
    "Inspect the current package manager, components.json, workspace and UI alias. Do not reinitialize a working UI.",
    `Preview with pnpm dlx shadcn@latest add ${items} --dry-run from the intended UI workspace, adapting the runner to the existing package manager. If an item already exists, reuse it. Review and install only missing dependencies without --overwrite.`,
    "Adapt the example imports to the actual alias. Keep real data, validation and persistence in the application. Verify accessibility and behavior, then run the project's existing typecheck/build.",
    "",
    "Reference example:",
    entry.code,
  ].join("\n");
  return (
    <DocsPreview
      mobileFirst
      title={entry.title}
      code={entry.code}
      agentPrompt={agentPrompt}
      sourceHref="/examples/components.tsx.txt"
      sourceLabel="Live example source"
    >
      <Demo />
    </DocsPreview>
  );
}
