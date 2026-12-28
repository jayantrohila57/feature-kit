"use client";

import { FieldKit } from "@features/field-kit";
import { CheckboxField, CheckboxGroupField, RadioField, SwitchField } from "@features/plugins";
import { DocsPreview } from "./preview.panel";

const card =
  "rounded-md border p-3 has-[[data-checked]]:border-primary has-[[data-checked]]:bg-primary/5";
const options = [
  { value: "compact", label: "Compact", description: "Show more items in less space." },
  { value: "comfortable", label: "Comfortable", description: "Use additional spacing." },
];
const topics = [
  { value: "examples", label: "Examples", description: "Explore snippets and usage." },
  { value: "guides", label: "Guides", description: "Read step-by-step guidance." },
];

const example = `const card = "rounded-md border p-3 has-[[data-checked]]:border-primary has-[[data-checked]]:bg-primary/5";

<FieldKit>
  <RadioField label="Layout" options={options} appearance="card" defaultValue="compact" />
  <CheckboxGroupField label="Sections to show" options={topics} appearance="card" defaultValue={["examples"]} />
  <CheckboxField className={card} label="Show labels" description="Include labels alongside icons." defaultValue />
  <SwitchField className={card} label="Reduce motion" description="Prefer fewer animations." />
</FieldKit>`;

export function ChoiceCardsPreview() {
  return (
    <DocsPreview
      mobileFirst
      title="Choice cards using existing controls"
      registryItems={["field-kit"]}
      code={example}
    >
      <FieldKit>
        <RadioField label="Layout" options={options} appearance="card" defaultValue="compact" />
        <CheckboxGroupField
          label="Sections to show"
          options={topics}
          appearance="card"
          defaultValue={["examples"]}
        />
        <CheckboxField
          className={card}
          label="Show labels"
          description="Include labels alongside icons."
          defaultValue
        />
        <SwitchField
          className={card}
          label="Reduce motion"
          description="Prefer fewer animations."
        />
      </FieldKit>
    </DocsPreview>
  );
}
