import type { ReactNode } from "react";
import { getDocumentationSpaces } from "../content/index";
import { DocsNavigation } from "../navigation/index";

export default function Layout({ children }: { children: ReactNode }) {
  const spaces = getDocumentationSpaces();
  return (
    <div className="site-container grid flex-1 min-w-0 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8">
      <DocsNavigation spaces={spaces} />
      <main id="main-content" className="flex min-w-0 flex-col">
        {children}
      </main>
    </div>
  );
}
