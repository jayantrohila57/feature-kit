import type { ReactNode } from "react";
import { getDocumentationSpaces } from "../content/index";
import { DocsLocalizationProvider } from "../localization/docs-localization";
import { DocsLayoutShell } from "./layout.shell";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <DocsLocalizationProvider>
      <DocsLayoutShell spaces={getDocumentationSpaces()}>{children}</DocsLayoutShell>
    </DocsLocalizationProvider>
  );
}
