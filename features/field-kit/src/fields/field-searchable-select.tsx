"use client";

import { type Ref, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
} from "@/components/ui/combobox";
import type { FieldBaseProps, FieldOption, FieldValueProps } from "../field.types";
import { FieldShell } from "../field-shell";

export type SearchableOption = FieldOption & {
  group?: string;
  keywords?: readonly string[];
};

type SearchableFieldBaseProps = FieldBaseProps & {
  options: readonly SearchableOption[];
  placeholder?: string;
  emptyMessage?: string;
  noResultsMessage?: string;
  optionsError?: string | undefined;
  clearable?: boolean;
  filterLocally?: boolean;
  onQueryChange?: ((query: string) => void) | undefined;
  allowCreate?: boolean | undefined;
  onCreateOption?: ((option: SearchableOption) => void) | undefined;
  ref?: Ref<HTMLInputElement> | undefined;
};

export type SearchableSelectFieldProps = SearchableFieldBaseProps & FieldValueProps<string | null>;
export type SearchableMultiSelectFieldProps = SearchableFieldBaseProps & FieldValueProps<string[]>;

type Entry = SearchableOption & { pendingCreation?: boolean };
type OptionGroup = { label: string; items: Entry[] };

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function includesQuery(option: Entry, query: string) {
  const term = normalize(query);
  return [
    option.label,
    option.value,
    option.description,
    option.group,
    ...(option.keywords ?? []),
  ].some((part) => part !== undefined && normalize(part).includes(term));
}

function groupOptions(options: readonly Entry[]) {
  const groups = new Map<string, OptionGroup>();
  for (const option of options) {
    const label = option.group ?? "";
    const group = groups.get(label);
    if (group) group.items.push(option);
    else groups.set(label, { label, items: [option] });
  }
  return [...groups.values()];
}

function OptionsList({ message }: { message: string }) {
  return (
    <ComboboxContent>
      <ComboboxEmpty>{message}</ComboboxEmpty>
      <ComboboxList>
        {(group: OptionGroup) => (
          <ComboboxGroup key={group.label} items={group.items}>
            {group.label ? <ComboboxLabel>{group.label}</ComboboxLabel> : null}
            <ComboboxCollection>
              {(option: Entry) => (
                <ComboboxItem
                  key={option.value}
                  value={option}
                  disabled={option.disabled}
                  className="pe-8"
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="break-words">
                      {option.pendingCreation ? `Create “${option.label}”` : option.label}
                    </span>
                    {option.description ? (
                      <span className="break-words text-xs text-muted-foreground">
                        {option.description}
                      </span>
                    ) : null}
                  </span>
                </ComboboxItem>
              )}
            </ComboboxCollection>
          </ComboboxGroup>
        )}
      </ComboboxList>
    </ComboboxContent>
  );
}

function useOptions({
  options,
  allowCreate,
  optionsError,
  onCreateOption,
}: Pick<SearchableFieldBaseProps, "options" | "allowCreate" | "optionsError" | "onCreateOption">) {
  const [query, setQuery] = useState("");
  const [created, setCreated] = useState<SearchableOption[]>([]);
  const currentOptions = options.concat(
    created.filter((option) => !options.some((existing) => existing.value === option.value)),
  );
  const label = query.trim();
  const candidate: Entry | null =
    allowCreate &&
    !optionsError &&
    label &&
    !currentOptions.some(
      (option) =>
        normalize(option.value) === normalize(label) ||
        normalize(option.label) === normalize(label),
    )
      ? { value: label, label, group: "New choice", pendingCreation: true }
      : null;

  function resolve(value: string): Entry {
    return currentOptions.find((option) => option.value === value) ?? { value, label: value };
  }

  function accept(entries: Entry[]) {
    const newOptions = entries
      .filter(
        (option) =>
          option.pendingCreation &&
          !currentOptions.some((existing) => existing.value === option.value),
      )
      .map(({ pendingCreation: _, group: __, ...option }) => option);
    if (newOptions.length > 0) {
      setCreated((previous) =>
        previous.concat(
          newOptions.filter((entry) => !previous.some((option) => option.value === entry.value)),
        ),
      );
      for (const option of newOptions) onCreateOption?.(option);
    }
    setQuery("");
  }

  return {
    resolve,
    accept,
    groups: groupOptions(candidate ? [...currentOptions, candidate] : currentOptions),
    hasOptions: currentOptions.length > 0,
    setQuery,
  };
}

function emptyText({
  optionsError,
  hasOptions,
  emptyMessage,
  noResultsMessage,
}: {
  optionsError: string | undefined;
  hasOptions: boolean;
  emptyMessage: string;
  noResultsMessage: string;
}) {
  return optionsError || (hasOptions ? noResultsMessage : emptyMessage);
}

function isSameOption(left: Entry, right: Entry) {
  return left.value === right.value;
}

export function SearchableSelectField({
  options,
  placeholder = "Search choices…",
  emptyMessage = "No choices available.",
  noResultsMessage = "No matching choices.",
  optionsError,
  allowCreate,
  onCreateOption,
  clearable = true,
  filterLocally = true,
  onQueryChange,
  value,
  defaultValue,
  onValueChange,
  ref,
  ...field
}: SearchableSelectFieldProps) {
  const [internal, setInternal] = useState<string | null>(defaultValue ?? null);
  const selection = value !== undefined ? value : internal;
  const catalog = useOptions({ options, allowCreate, optionsError, onCreateOption });

  function change(next: Entry | null) {
    if (field.readOnly || field.disabled || field.loading) return;
    catalog.accept(next ? [next] : []);
    const id = next?.value ?? null;
    if (value === undefined) setInternal(id);
    onValueChange?.(id);
  }

  return (
    <FieldShell {...field} error={field.error || optionsError}>
      {(control) => (
        <div className="flex min-w-0 items-start gap-2">
          <div className="min-w-0 flex-1">
            <Combobox<Entry>
              name={field.name}
              items={optionsError ? [] : catalog.groups}
              value={selection === null ? null : catalog.resolve(selection)}
              itemToStringLabel={(item) => item.label}
              itemToStringValue={(item) => item.value}
              isItemEqualToValue={isSameOption}
              filter={filterLocally ? includesQuery : null}
              disabled={control.disabled}
              readOnly={field.readOnly}
              required={field.required}
              onInputValueChange={(query, event) => {
                catalog.setQuery(query);
                if (event.reason === "input-change" || event.reason === "input-clear") {
                  onQueryChange?.(query);
                }
              }}
              onValueChange={change}
            >
              <ComboboxInput
                {...control}
                ref={ref}
                className="w-full"
                placeholder={placeholder}
                onBlur={field.onBlur}
              />
              <OptionsList
                message={emptyText({
                  optionsError,
                  hasOptions: catalog.hasOptions,
                  emptyMessage,
                  noResultsMessage,
                })}
              />
            </Combobox>
          </div>
          {clearable ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={control.disabled || field.readOnly || selection === null}
              onClick={() => {
                change(null);
                onQueryChange?.("");
              }}
            >
              Clear
            </Button>
          ) : null}
        </div>
      )}
    </FieldShell>
  );
}

export function SearchableMultiSelectField({
  options,
  placeholder = "Search and select…",
  emptyMessage = "No choices available.",
  noResultsMessage = "No matching choices.",
  optionsError,
  allowCreate,
  onCreateOption,
  clearable = true,
  filterLocally = true,
  onQueryChange,
  value,
  defaultValue,
  onValueChange,
  ref,
  ...field
}: SearchableMultiSelectFieldProps) {
  const [internal, setInternal] = useState<string[]>(defaultValue ?? []);
  const selection = value ?? internal;
  const catalog = useOptions({ options, allowCreate, optionsError, onCreateOption });
  const entries = selection.map(catalog.resolve);

  function change(next: Entry[]) {
    if (field.readOnly || field.disabled || field.loading) return;
    catalog.accept(next);
    const ids = [...new Set(next.map((option) => option.value))];
    if (value === undefined) setInternal(ids);
    onValueChange?.(ids);
  }

  return (
    <FieldShell {...field} error={field.error || optionsError}>
      {(control) => (
        <div className="min-w-0 space-y-2">
          <div className="flex min-w-0 items-start gap-2">
            <div className="min-w-0 flex-1">
              <Combobox<Entry, true>
                name={field.name}
                items={optionsError ? [] : catalog.groups}
                value={entries}
                multiple
                itemToStringLabel={(item) => item.label}
                itemToStringValue={(item) => item.value}
                isItemEqualToValue={isSameOption}
                filter={filterLocally ? includesQuery : null}
                disabled={control.disabled}
                readOnly={field.readOnly}
                required={field.required}
                onInputValueChange={(query, event) => {
                  catalog.setQuery(query);
                  if (event.reason === "input-change" || event.reason === "input-clear") {
                    onQueryChange?.(query);
                  }
                }}
                onValueChange={change}
              >
                <ComboboxInput
                  {...control}
                  ref={ref}
                  className="w-full"
                  placeholder={placeholder}
                  onBlur={field.onBlur}
                />
                <OptionsList
                  message={emptyText({
                    optionsError,
                    hasOptions: catalog.hasOptions,
                    emptyMessage,
                    noResultsMessage,
                  })}
                />
              </Combobox>
            </div>
            {clearable ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={control.disabled || field.readOnly || selection.length === 0}
                onClick={() => {
                  change([]);
                  onQueryChange?.("");
                }}
              >
                Clear all
              </Button>
            ) : null}
          </div>
          <div className="flex min-w-0 flex-wrap items-center gap-1" aria-live="polite">
            {entries.length === 0 ? (
              <span className="text-xs text-muted-foreground">No choices selected.</span>
            ) : (
              entries.map((entry) => (
                <Button
                  key={entry.value}
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label={`Remove ${entry.label}`}
                  disabled={control.disabled || field.readOnly}
                  className="max-w-full whitespace-normal"
                  onClick={() => change(entries.filter((option) => option.value !== entry.value))}
                >
                  {entry.label} <span aria-hidden="true">×</span>
                </Button>
              ))
            )}
          </div>
        </div>
      )}
    </FieldShell>
  );
}
