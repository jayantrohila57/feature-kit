"use client";

import { PasswordField } from "@features/field-kit/fields/password";
import { isValidSlug, SlugField } from "@features/field-kit/fields/slug";
import { useState } from "react";
import { DocsPreview } from "./preview.panel";

function PasswordExample() {
  const [readOnly, setReadOnly] = useState(false);
  return (
    <div className="space-y-4">
      <PasswordField
        label="Practice password"
        description="Use dummy text only. This example does not submit or store credentials."
        autoComplete="off"
        readOnly={readOnly}
      />
      <button
        type="button"
        aria-pressed={readOnly}
        className="cursor-pointer rounded-md border px-3 py-2 text-sm hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
        onClick={() => setReadOnly((current) => !current)}
      >
        Read-only mode
      </button>
    </div>
  );
}

function SlugExample() {
  const [slug, setSlug] = useState("sample-page");
  const [normalize, setNormalize] = useState(false);
  const [touched, setTouched] = useState(false);
  const valid = isValidSlug(slug) && slug.length <= 48;
  return (
    <div className="space-y-4">
      <SlugField
        label="Page slug"
        name="slug"
        value={slug}
        onValueChange={(next) => {
          setSlug(next);
          setTouched(false);
        }}
        onBlur={() => setTouched(true)}
        required
        maxLength={48}
        normalizeOnBlur={normalize}
        error={touched && !valid ? "Use lowercase letters, digits and single hyphens." : undefined}
        description="Try a title or edit the slug directly. Normalization is optional."
      />
      <button
        type="button"
        aria-pressed={normalize}
        className="cursor-pointer rounded-md border px-3 py-2 text-sm hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
        onClick={() => setNormalize((current) => !current)}
      >
        Normalize on blur
      </button>
      <output className="block break-all text-sm text-muted-foreground" aria-live="polite">
        {valid ? `/pages/${slug}` : "A valid example path will appear here."}
      </output>
    </div>
  );
}

const passwordCode =
  '"use client";\n\nimport { useState } from "react";\nimport { PasswordField } from "@/src/features/field-kit/fields/field-password";\n\nexport function PasswordExample() {\n  const [readOnly, setReadOnly] = useState(false);\n  return (\n    <div className="space-y-4">\n      <PasswordField\n        label="Practice password"\n        description="Use dummy text only. This example does not submit or store credentials."\n        autoComplete="off"\n        readOnly={readOnly}\n      />\n      <button\n        type="button"\n        aria-pressed={readOnly}\n        className="cursor-pointer rounded-md border px-3 py-2 text-sm hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"\n        onClick={() => setReadOnly((current) => !current)}\n      >\n        Read-only mode\n      </button>\n    </div>\n  );\n}\n';
const slugCode =
  '"use client";\n\nimport { useState } from "react";\nimport { SlugField, isValidSlug } from "@/src/features/field-kit/fields/field-slug";\n\nexport function SlugExample() {\n  const [slug, setSlug] = useState("sample-page");\n  const [normalize, setNormalize] = useState(false);\n  const [touched, setTouched] = useState(false);\n  const valid = isValidSlug(slug) && slug.length <= 48;\n  return (\n    <div className="space-y-4">\n      <SlugField\n        label="Page slug"\n        name="slug"\n        value={slug}\n        onValueChange={(next) => {\n          setSlug(next);\n          setTouched(false);\n        }}\n        onBlur={() => setTouched(true)}\n        required\n        maxLength={48}\n        normalizeOnBlur={normalize}\n        error={touched && !valid ? "Use lowercase letters, digits and single hyphens." : undefined}\n        description="Try a title or edit the slug directly. Normalization is optional."\n      />\n      <button\n        type="button"\n        aria-pressed={normalize}\n        className="cursor-pointer rounded-md border px-3 py-2 text-sm hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"\n        onClick={() => setNormalize((current) => !current)}\n      >\n        Normalize on blur\n      </button>\n      <output className="block break-all text-sm text-muted-foreground" aria-live="polite">\n        {valid ? "/pages/" + slug : "A valid example path will appear here."}\n      </output>\n    </div>\n  );\n}\n';

export function PasswordFieldPreview() {
  return (
    <DocsPreview
      mobileFirst
      title="Reveal a practice password"
      registryItems={["field-password"]}
      code={passwordCode}
    >
      <PasswordExample />
    </DocsPreview>
  );
}

export function SlugFieldPreview() {
  return (
    <DocsPreview
      mobileFirst
      title="Opt in to ASCII slug normalization"
      registryItems={["field-slug"]}
      code={slugCode}
    >
      <SlugExample />
    </DocsPreview>
  );
}
