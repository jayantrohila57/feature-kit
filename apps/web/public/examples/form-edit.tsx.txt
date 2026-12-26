"use client";

import { FieldKit } from "@features/field-kit/core";
import { TextField } from "@features/field-kit/fields/text";
import { FormKit, useFormContext, useFormKitPending, useFormState } from "@features/form-kit";
import { Button } from "@packages/ui/components/button";
import { useState } from "react";
import { z } from "zod";
import { PreviewFormContent, PreviewFormFooter } from "./preview.form-card";
import { DocsPreview } from "./preview.panel";

const schema = z.object({ name: z.string().trim().min(2, "Enter a project name.") });

type Input = z.input<typeof schema>;

type RecordSnapshot = { revision: number; values: Input };

const initialRecord: RecordSnapshot = { revision: 1, values: { name: "Aurora portal" } };

class VersionConflict extends Error {}

function EditFields({
  baseline,
  current,
  reload,
  simulateUpdate,
}: {
  baseline: RecordSnapshot;
  current: RecordSnapshot;
  reload: () => void;
  simulateUpdate: () => void;
}) {
  const { control } = useFormContext<Input>();
  const { isDirty } = useFormState({ control });
  const pending = useFormKitPending();
  const stale = current.revision !== baseline.revision;

  return (
    <>
      <PreviewFormContent>
        <div className="space-y-2 rounded-md border bg-secondary/35 p-3">
          <p className="text-sm font-medium">
            Server revision {current.revision}: {current.values.name}
          </p>
          <p aria-live="polite" className="text-xs text-muted-foreground">
            Editing revision {baseline.revision} ·{" "}
            {isDirty ? "Unsaved changes" : "No unsaved changes"}
          </p>
          {stale ? (
            <p role="status" className="text-xs text-destructive">
              A newer version is available. Current edits have not been replaced.
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={simulateUpdate}
            >
              Simulate server update
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending || !stale}
              onClick={reload}
            >
              Load latest (discard edits)
            </Button>
          </div>
        </div>
        <FieldKit>
          <FormKit.Field
            control={control}
            name="name"
            render={({ field, fieldState }) => (
              <TextField
                label="Project name"
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                error={fieldState.error?.message}
                disabled={pending}
                required
              />
            )}
          />
        </FieldKit>
      </PreviewFormContent>
      <PreviewFormFooter className="flex flex-wrap justify-end gap-2">
        <FormKit.Reset disabled={!isDirty}>Discard changes</FormKit.Reset>
        <FormKit.Submit disabled={!isDirty} pendingChildren="Saving…">
          Save changes
        </FormKit.Submit>
      </PreviewFormFooter>
    </>
  );
}

export function EditProjectForm() {
  const [current, setCurrent] = useState(initialRecord);
  const [baseline, setBaseline] = useState(initialRecord);
  const [notice, setNotice] = useState("");

  return (
    <div className="space-y-4">
      <FormKit
        key={baseline.revision}
        schema={schema}
        defaultValues={baseline.values}
        className="space-y-4 [&>[data-slot=form-kit-error]]:mx-(--card-spacing)"
        onSubmit={async (values) => {
          setNotice("");
          await new Promise((resolve) => setTimeout(resolve, 600));
          if (baseline.revision !== current.revision) throw new VersionConflict();
          const saved = { revision: current.revision + 1, values };
          setCurrent(saved);
          setBaseline(saved);
          setNotice(`Saved revision ${saved.revision}.`);
        }}
        mapServerError={(error) =>
          error instanceof VersionConflict
            ? { form: "A newer version exists. Load it explicitly before saving." }
            : { form: "Could not save the project. Try again." }
        }
      >
        <EditFields
          baseline={baseline}
          current={current}
          reload={() => {
            setBaseline(current);
            setNotice(`Loaded revision ${current.revision}.`);
          }}
          simulateUpdate={() => {
            setNotice("");
            setCurrent((record) => ({
              revision: record.revision + 1,
              values: { name: `Aurora portal – revision ${record.revision + 1}` },
            }));
          }}
        />
      </FormKit>
      {notice ? (
        <PreviewFormContent>
          <p role="status" className="text-sm">
            {notice}
          </p>
        </PreviewFormContent>
      ) : null}
    </div>
  );
}

export function FormEditPreview() {
  return (
    <DocsPreview
      contentLayout="form"
      registryItems={["form-kit", "field-text"]}
      consumerAliases
      sourceHref="/examples/form-edit.tsx.txt"
      title="Edit an existing project"
      filename="edit-project.tsx"
      code={`"use client";

import { FieldKit } from "@/src/features/field-kit/field-kit";
import { TextField } from "@/src/features/field-kit/fields/field-text";
import { FormKit, useFormContext, useFormKitPending, useFormState } from "@/src/features/form-kit";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { z } from "zod";

const schema = z.object({ name: z.string().trim().min(2, "Enter a project name.") });

type Input = z.input<typeof schema>;

type RecordSnapshot = { revision: number; values: Input };

const initialRecord: RecordSnapshot = { revision: 1, values: { name: "Aurora portal" } };

class VersionConflict extends Error {}

function EditFields({
  baseline,
  current,
  reload,
  simulateUpdate,
}: {
  baseline: RecordSnapshot;
  current: RecordSnapshot;
  reload: () => void;
  simulateUpdate: () => void;
}) {
  const { control } = useFormContext<Input>();
  const { isDirty } = useFormState({ control });
  const pending = useFormKitPending();
  const stale = current.revision !== baseline.revision;

  return (
    <>
      <div className="space-y-2 rounded-md border bg-secondary/35 p-3">
        <p className="text-sm font-medium">
          Server revision {current.revision}: {current.values.name}
        </p>
        <p aria-live="polite" className="text-xs text-muted-foreground">
          Editing revision {baseline.revision} ·{" "}
          {isDirty ? "Unsaved changes" : "No unsaved changes"}
        </p>
        {stale ? (
          <p role="status" className="text-xs text-destructive">
            A newer version is available. Current edits have not been replaced.
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={simulateUpdate}
          >
            Simulate server update
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending || !stale}
            onClick={reload}
          >
            Load latest (discard edits)
          </Button>
        </div>
      </div>
      <FieldKit>
        <FormKit.Field
          control={control}
          name="name"
          render={({ field, fieldState }) => (
            <TextField
              label="Project name"
              name={field.name}
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              ref={field.ref}
              error={fieldState.error?.message}
              disabled={pending}
              required
            />
          )}
        />
      </FieldKit>
      <FormKit.Actions className="flex flex-wrap justify-end gap-2">
        <FormKit.Reset disabled={!isDirty}>Discard changes</FormKit.Reset>
        <FormKit.Submit disabled={!isDirty} pendingChildren="Saving…">
          Save changes
        </FormKit.Submit>
      </FormKit.Actions>
    </>
  );
}

export function EditProjectForm() {
  const [current, setCurrent] = useState(initialRecord);
  const [baseline, setBaseline] = useState(initialRecord);
  const [notice, setNotice] = useState("");

  return (
    <div className="space-y-4">
      <FormKit
        key={baseline.revision}
        schema={schema}
        defaultValues={baseline.values}
        className="space-y-4"
        onSubmit={async (values) => {
          setNotice("");
          await new Promise((resolve) => setTimeout(resolve, 600));
          if (baseline.revision !== current.revision) throw new VersionConflict();
          const saved = { revision: current.revision + 1, values };
          setCurrent(saved);
          setBaseline(saved);
          setNotice(\`Saved revision \${saved.revision}.\`);
        }}
        mapServerError={(error) =>
          error instanceof VersionConflict
            ? { form: "A newer version exists. Load it explicitly before saving." }
            : { form: "Could not save the project. Try again." }
        }
      >
        <EditFields
          baseline={baseline}
          current={current}
          reload={() => {
            setBaseline(current);
            setNotice(\`Loaded revision \${current.revision}.\`);
          }}
          simulateUpdate={() => {
            setNotice("");
            setCurrent((record) => ({
              revision: record.revision + 1,
              values: { name: \`Aurora portal – revision \${record.revision + 1}\` },
            }));
          }}
        />
      </FormKit>
      {notice ? (
        <p role="status" className="text-sm">
          {notice}
        </p>
      ) : null}
    </div>
  );
}`}
    >
      <EditProjectForm />
    </DocsPreview>
  );
}
