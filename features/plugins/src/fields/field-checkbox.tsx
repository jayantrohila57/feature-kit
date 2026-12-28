"use client";

import type { Ref } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import type { FieldBaseProps, FieldValueProps } from "../core";
import { FieldShell } from "../core";

export type CheckboxFieldProps = FieldBaseProps &
  FieldValueProps<boolean> & { ref?: Ref<HTMLElement> | undefined };

export function CheckboxField({
  value,
  defaultValue,
  onValueChange,
  ref,
  ...field
}: CheckboxFieldProps) {
  return (
    <FieldShell {...field} horizontal>
      {(control) => (
        <Checkbox
          {...control}
          ref={ref}
          name={field.name}
          checked={value}
          defaultChecked={defaultValue}
          onCheckedChange={(checked) => onValueChange?.(checked)}
          onBlur={field.onBlur}
          readOnly={field.readOnly}
          required={field.required}
        />
      )}
    </FieldShell>
  );
}
