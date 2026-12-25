import { FeatureKitHeader } from "@modules/website/chrome";
import type { ReactNode } from "react";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <FeatureKitHeader />
      <div className="relative flex flex-1 flex-col">{children}</div>
    </div>
  );
}
