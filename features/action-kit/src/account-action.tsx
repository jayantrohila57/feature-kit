"use client";

import { UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ActionVariant } from "./action.types";
import { ActionTooltip } from "./action-tooltip";

export function AccountAction({
  href,
  label = "Account",
  variant = "full",
}: {
  href: string;
  label?: string;
  variant?: ActionVariant;
}) {
  return (
    <ActionTooltip variant={variant} label={label}>
      <Button
        nativeButton={false}
        render={<a href={href} />}
        variant="ghost"
        size={variant === "icon" ? "icon" : "default"}
        aria-label={label}
        title={label}
      >
        <UserRound aria-hidden="true" />
        {variant === "full" && label}
      </Button>
    </ActionTooltip>
  );
}
