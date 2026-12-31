"use client";

import type { ReactNode } from "react";

export type ActionVariant = "icon" | "full";
export type ThemeMode = "light" | "dark" | "system";
export type ActionConfirmation = {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
};
export type ActionToastMessages = { loading: string; success: string; error: string };
export type ActionToast = {
  messages: ActionToastMessages;
  track: (promise: Promise<void>, messages: ActionToastMessages) => void;
};
export type ActionDescriptor = {
  label: string;
  icon?: ReactNode;
  onAction: () => void | Promise<void>;
  disabled?: boolean;
  destructive?: boolean;
  confirmation?: ActionConfirmation;
  onError?: (error: unknown) => void;
  toast?: ActionToast;
};

export type AccountIdentity = {
  name?: string;
  subtitle?: string;
  image?: string;
  initials?: string;
};
