"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import type { ComponentProps } from "react";
import { Button } from "@/packages/ui/components/button";

export function ThemeToggle({
  className,
  tooltip,
  variant = "ghost",
  size = "icon",
}: {
  className?: string;
  tooltip?: string;
  variant?: ComponentProps<typeof Button>["variant"];
  size?: ComponentProps<typeof Button>["size"];
}) {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Button
      className={className}
      size={size}
      variant={variant}
      aria-label="Toggle theme"
      title={tooltip ?? "Toggle theme"}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Sun className="size-4 dark:hidden" aria-hidden />
      <Moon className="hidden size-4 dark:block" aria-hidden />
    </Button>
  );
}
