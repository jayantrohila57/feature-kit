"use client";

import { type ComponentProps, useRef, useState } from "react";
import { FieldGroup } from "@/components/ui/field";

type FieldKitStateProps<T extends Record<string, unknown>> =
  | { values: T; defaultValues?: never; onValuesChange: (values: T) => void }
  | { values?: never; defaultValues: T; onValuesChange?: (values: T) => void };

/** A group of independent fields, not a native form. */
export function FieldKit(props: ComponentProps<typeof FieldGroup>) {
  return <FieldGroup {...props} />;
}

/** Optional shallow field-group state for filters and small editors. */
export function useFieldKit<T extends Record<string, unknown>>(props: FieldKitStateProps<T>) {
  const [local, setLocal] = useState<T>(() => {
    const initial = props.values ?? props.defaultValues;
    if (initial === undefined) throw new Error("Field Kit requires values or defaultValues.");
    return initial;
  });
  const values = props.values ?? local;
  // Track the latest uncontrolled snapshot synchronously so multiple edits
  // in one event do not overwrite one another before React renders.
  const localSnapshot = useRef(local);

  function setValues(update: Partial<T> | ((current: T) => Partial<T>)) {
    const current = props.values ?? localSnapshot.current;
    const patch = typeof update === "function" ? update(current) : update;
    const next = { ...current, ...patch };
    if (Object.keys(patch).every((key) => Object.is(current[key], next[key]))) return;
    if (props.values === undefined) {
      localSnapshot.current = next;
      setLocal(next);
    }
    props.onValuesChange?.(next);
  }

  function setValue<K extends keyof T>(name: K, value: T[K]) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  function bind<K extends keyof T & string>(name: K) {
    return { name, value: values[name], onValueChange: (value: T[K]) => setValue(name, value) };
  }

  return { values, setValue, setValues, bind };
}
