import { FormKit } from "@features/form-kit";
import { CardContent, CardFooter } from "@packages/ui/components/card";
import { cn } from "@packages/ui/lib/utils";
import type { ComponentProps } from "react";

/** Site-only presentation. The copied examples keep their own form layout. */
export function PreviewFormContent({ className, ...props }: ComponentProps<typeof CardContent>) {
  return <CardContent className={cn("min-w-0 space-y-4", className)} {...props} />;
}

/** Keep the actual Form Kit actions and their submit/reset ownership inside the
 * original form; only the preview's surrounding card presentation changes. */
export function PreviewFormFooter({ className, ...props }: ComponentProps<typeof FormKit.Actions>) {
  return (
    <CardFooter>
      <FormKit.Actions className={cn("w-full", className)} {...props} />
    </CardFooter>
  );
}
