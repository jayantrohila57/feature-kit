import { getRegisteredItems } from "@modules/registry";
import { ImportBuilder } from "./install.builder";

export default function ImportBuilderPage() {
  const entries = getRegisteredItems().map(({ name, title, description, type, meta }) => ({
    name,
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    type,
    kit: meta?.featureKit?.kit ?? name,
    layout: meta?.featureKit?.layout ?? "both",
  }));
  return (
    <main id="main-content" className="site-container content-space flex-1">
      <header className="mb-8 max-w-3xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-link">Developer tools</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Import Builder</h1>
        <p className="text-base text-muted-foreground">
          Configure a source-code installation for your existing application. Choose a layout and
          destination, then generate the exact commands or guidance for your workflow.
        </p>
      </header>
      <ImportBuilder entries={entries} />
    </main>
  );
}
