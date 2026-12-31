"use client";

import { LoaderCircle, Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ActionToast, ActionVariant, ThemeMode } from "./action.types";
import { useAction } from "./action-runner";
import { ActionTooltip } from "./action-tooltip";

const themeIcons = { light: Sun, dark: Moon, system: Monitor };
export function ThemeButton({
  value,
  onChange,
  label = "Theme",
  variant = "icon",
  toast,
  onError,
  errorMessage = "Could not change theme. Try again.",
  labels = { light: "Light", dark: "Dark", system: "System" },
}: {
  value: ThemeMode;
  onChange: (value: ThemeMode) => void | Promise<void>;
  toast?: ActionToast;
  onError?: (error: unknown) => void;
  errorMessage?: string;
  label?: string;
  variant?: ActionVariant;
  labels?: Record<ThemeMode, string>;
}) {
  const Icon = themeIcons[value];
  const runner = useAction({
    label,
    onAction: () => {},
    ...(toast ? { toast } : {}),
    ...(onError ? { onError } : {}),
  });
  return (
    <>
      <DropdownMenu>
        <ActionTooltip variant={variant} label={label}>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size={variant === "icon" ? "icon" : "default"}
                aria-label={label}
                title={label}
                disabled={runner.pending}
                aria-busy={runner.pending}
              />
            }
          >
            {runner.pending ? (
              <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />
            ) : (
              <Icon aria-hidden="true" />
            )}
            {variant === "full" && label}
          </DropdownMenuTrigger>
        </ActionTooltip>
        <DropdownMenuContent align="end">
          <DropdownMenuRadioGroup
            value={value}
            onValueChange={(next) => {
              if (next !== value && (next === "light" || next === "dark" || next === "system"))
                void runner.execute(() => onChange(next));
            }}
          >
            {(["light", "dark", "system"] as const).map((mode) => {
              const ModeIcon = themeIcons[mode];
              return (
                <DropdownMenuRadioItem key={mode} value={mode}>
                  <ModeIcon aria-hidden="true" />
                  {labels[mode]}
                </DropdownMenuRadioItem>
              );
            })}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      {runner.error && (
        <span role="alert" className="text-xs text-destructive">
          {errorMessage}
        </span>
      )}
    </>
  );
}
