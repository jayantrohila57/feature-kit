"use client";

import { type ComponentProps, useState } from "react";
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

  function setValue<K extends keyof T>(name: K, value: T[K]) {
    if (Object.is(values[name], value)) return;
    const next = { ...values, [name]: value };
    if (props.values === undefined) setLocal(next);
    props.onValuesChange?.(next);
  }

  function bind<K extends keyof T & string>(name: K) {
    return { name, value: values[name], onValueChange: (value: T[K]) => setValue(name, value) };
  }

  return { values, setValue, bind };
}
