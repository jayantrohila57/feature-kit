import type { ReactNode } from "react";
import { getDocumentationSections } from "../content/index";
import { DocsNavigation } from "../navigation/index";

export default function Layout({ children }: { children: ReactNode }) {
  const sections = getDocumentationSections();
  return (
    <div className="site-container grid flex-1 min-w-0 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8">
      <DocsNavigation sections={sections} />
      <main id="main-content" className="min-w-0">
        {children}
      </main>
    </div>
  );
}
