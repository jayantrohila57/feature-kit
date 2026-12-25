import type { ReactNode } from "react";
import { getDocumentationSpaces } from "../content/index";
import { DocsLayoutShell } from "./layout.shell";

export default function Layout({ children }: { children: ReactNode }) {
  return <DocsLayoutShell spaces={getDocumentationSpaces()}>{children}</DocsLayoutShell>;
}
