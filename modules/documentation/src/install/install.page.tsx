import {
  getRegisteredItems,
  getRegistryDependencyNames,
  getRegistryItemRole,
} from "@modules/registry";
import { ArrowRight, BookOpen, Layers3, PackageOpen, Terminal } from "lucide-react";
import Link from "next/link";
import { ImportBuilder } from "./install.builder";

const steps = [
  { href: "#builder-project-heading", label: "Project configuration", icon: Layers3 },
  { href: "#builder-entries-heading", label: "Published kits and plugins", icon: PackageOpen },
  { href: "#builder-output-heading", label: "Installation output", icon: Terminal },
] as const;

export default function ImportBuilderPage() {
  const registry = getRegisteredItems();
  const entries = registry.map((item) => {
    const { name, title, description, type, meta } = item;
    return {
      name,
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
      type,
      role: getRegistryItemRole(item),
      includedDependencies: getRegistryDependencyNames(item, registry),
      targetDirectories: [
        ...new Set(
          (item.files ?? []).flatMap(({ target }) => {
            if (!target?.startsWith("~/")) return [];
            const relative = target.slice(2);
            const slash = relative.lastIndexOf("/");
            return [slash < 0 ? "." : relative.slice(0, slash)];
          }),
        ),
      ].sort(),
      kit: meta?.featureKit?.kit ?? name,
      layout: meta?.featureKit?.layout ?? "both",
      ...(meta?.workspacePrerequisites?.length
        ? { workspacePrerequisites: meta.workspacePrerequisites }
        : {}),
    };
  });
  return (
    <main id="main-content" tabIndex={-1} className="min-w-0 flex-1">
      <div
        aria-hidden
        className="h-[var(--chrome-row-height)] border-b border-border bg-secondary/45"
      />
      <div className="grid min-w-0 lg:grid-cols-[var(--docs-sidebar-width)_minmax(0,1fr)]">
        <aside className="hidden min-w-0 border-e border-border bg-secondary/40 lg:block">
          <nav aria-label="Builder sections" className="sticky top-[var(--site-header-height)]">
            <div className="flex h-[var(--chrome-row-height)] items-center border-b border-border bg-secondary/70">
              <span className="chrome-icon-cell border-e border-border" aria-hidden>
                <span className="icon-box icon-box-ghost">
                  <Terminal />
                </span>
              </span>
              <span className="px-3 font-medium text-sm">Import Builder</span>
            </div>
            <div
              aria-hidden
              className="h-[var(--chrome-row-height)] border-b border-border bg-secondary/45"
            />
            {steps.map(({ href, label, icon: Icon }, index) => (
              <a
                key={href}
                href={href}
                className="flex h-[var(--chrome-row-height)] min-w-0 items-center border-b border-border text-sm text-muted-foreground transition-colors hover:bg-hover-surface hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
              >
                <span className="chrome-icon-cell border-e border-border" aria-hidden>
                  <span className="icon-box icon-box-ghost">
                    <Icon />
                  </span>
                </span>
                <span className="min-w-0 flex-1 truncate px-3">
                  <span className="me-2 font-mono text-xs text-link">0{index + 1}</span>
                  {label}
                </span>
              </a>
            ))}
            <Link
              href="/docs/installation"
              className="flex h-[var(--chrome-row-height)] items-center border-b border-border text-sm text-muted-foreground transition-colors hover:bg-hover-surface hover:text-foreground"
            >
              <span className="chrome-icon-cell border-e border-border" aria-hidden>
                <span className="icon-box icon-box-ghost">
                  <BookOpen />
                </span>
              </span>
              <span className="min-w-0 flex-1 px-3">Installation guide</span>
              <ArrowRight className="me-3 size-4 shrink-0" aria-hidden />
            </Link>
          </nav>
        </aside>
        <div className="min-w-0">
          <header className="border-b border-border">
            <div className="flex min-h-[var(--chrome-row-height)] items-center justify-between gap-2 px-3">
              <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Import Builder</h1>
              <span className="font-mono text-xs uppercase tracking-wide text-link">
                Developer tools
              </span>
            </div>
            <p className="border-t border-border px-3 py-3 text-base leading-relaxed text-muted-foreground">
              Configure a source-code installation for your existing application. Choose the layout,
              select kits, plugins or blocks, and generate commands for your workflow.{" "}
              <strong className="font-medium text-foreground">No files are changed here.</strong>
            </p>
          </header>
          <div
            aria-hidden
            className="h-[var(--chrome-row-height)] border-b border-border bg-secondary/45"
          />
          <ImportBuilder entries={entries} />
        </div>
      </div>
    </main>
  );
}
