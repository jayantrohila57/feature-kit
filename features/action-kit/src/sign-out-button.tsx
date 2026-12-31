"use client";

import { LogOut } from "lucide-react";
import type { ActionDescriptor, ActionVariant } from "./action.types";
import { ActionButton } from "./action-button";

export function SignOutButton({
  action,
  variant = "full",
}: {
  action: ActionDescriptor;
  variant?: ActionVariant;
}) {
  return <ActionButton variant={variant} action={{ ...action, icon: action.icon ?? <LogOut /> }} />;
}
