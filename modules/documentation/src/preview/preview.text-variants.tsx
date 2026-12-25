"use client";

import { FieldKit } from "@features/field-kit/core";
import { TextField } from "@features/field-kit/fields/text";
import { DocsPreview } from "./preview.panel";

const example = `"use client";

import { FieldKit } from "@/src/features/field-kit/field-kit";
import { TextField } from "@/src/features/field-kit/fields/field-text";

export function ContactFields() {
  return (
    <FieldKit>
      <TextField label="Full name" name="name" autoComplete="name" />
      <TextField label="Work email" name="email" type="email"
        autoComplete="email" placeholder="name@example.com" />
      <TextField label="Telephone" name="phone" type="tel"
        autoComplete="tel" placeholder="+91 00000 00000" />
      <TextField label="Website" name="website" type="url"
        autoComplete="url" placeholder="https://example.com" />
      <TextField label="Search" name="query" type="search"
        placeholder="Search projects" />
      <TextField label="Demo password" name="password" type="password"
        autoComplete="new-password" description="Use dummy text only." />
      <TextField label="Postal code" name="postalCode" inputMode="numeric"
        autoComplete="postal-code" placeholder="012345" />
    </FieldKit>
  );
}`;

export function TextVariantsPreview() {
  return (
    <DocsPreview
      mobileFirst
      registryItems={["field-text"]}
      consumerAliases
      sourceHref="/examples/text-variants.tsx.txt"
      title="Native text input variants"
      code={example}
    >
      <p className="mb-4 text-xs text-muted-foreground">
        These inputs are local and uncontrolled. No values are submitted or displayed back. Use
        dummy text only for the password example.
      </p>
      <FieldKit>
        <TextField label="Full name" name="name" autoComplete="name" />
        <TextField
          label="Work email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
        />
        <TextField
          label="Telephone"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="+91 00000 00000"
        />
        <TextField
          label="Website"
          name="website"
          type="url"
          autoComplete="url"
          placeholder="https://example.com"
        />
        <TextField label="Search" name="query" type="search" placeholder="Search projects" />
        <TextField
          label="Demo password"
          name="password"
          type="password"
          autoComplete="new-password"
          description="Use dummy text only."
        />
        <TextField
          label="Postal code"
          name="postalCode"
          inputMode="numeric"
          autoComplete="postal-code"
          placeholder="012345"
        />
      </FieldKit>
    </DocsPreview>
  );
}
