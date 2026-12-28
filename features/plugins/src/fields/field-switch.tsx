"use client";

import type { Ref } from "react";
import { Switch } from "@/components/ui/switch";
import type { FieldBaseProps, FieldValueProps } from "../core";
import { FieldShell } from "../core";

export type SwitchFieldProps = FieldBaseProps &
  FieldValueProps<boolean> & { ref?: Ref<HTMLElement> | undefined };

export function SwitchField({
  value,
  defaultValue,
  onValueChange,
  ref,
  ...field
}: SwitchFieldProps) {
  return (
    <FieldShell {...field} horizontal>
      {(control) => (
        <Switch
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
