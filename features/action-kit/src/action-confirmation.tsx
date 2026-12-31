"use client";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { ActionDescriptor } from "./action.types";
import type { useAction } from "./action-runner";

export function Confirmation({
  action,
  runner,
}: {
  action: ActionDescriptor;
  runner: ReturnType<typeof useAction>;
}) {
  const confirmation = action.confirmation;
  if (!confirmation) return null;
  return (
    <AlertDialog open={runner.confirming} onOpenChange={runner.setConfirming}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{confirmation.title}</AlertDialogTitle>
          <AlertDialogDescription>{confirmation.description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <Button variant="outline" onClick={() => runner.setConfirming(false)}>
            {confirmation.cancelLabel ?? "Cancel"}
          </Button>
          <Button
            variant={action.destructive ? "destructive" : "default"}
            onClick={() => {
              void runner.execute();
            }}
          >
            {confirmation.confirmLabel ?? "Continue"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
