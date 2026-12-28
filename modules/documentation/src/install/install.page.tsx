import {
  getRegisteredItems,
  getRegistryDependencyNames,
  getRegistryItemRole,
  isFieldPlugin,
} from "@modules/registry";
import Link from "next/link";
import { getDocumentationSpaces } from "../content/index";
import { ImportBuilder } from "./install.builder";
import { BuilderLayout } from "./install.header";

const steps = [
  {
    href: "#builder-project-heading",
    label: "Project configuration",
  },
  {
    href: "#builder-entries-heading",
    label: "Browse catalog",
  },
  {
    href: "#builder-plugins-heading",
    label: "Choose entries",
  },
  {
    href: "#builder-output-heading",
    label: "Installation output",
  },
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
      scope: isFieldPlugin(item) ? "plugins" : (meta?.featureKit?.kit ?? name),
      kit: meta?.featureKit?.kit ?? name,
      layout: meta?.featureKit?.layout ?? "both",
      ...(meta?.workspacePrerequisites?.length
        ? { workspacePrerequisites: meta.workspacePrerequisites }
        : {}),
    };
  });
  return (
    <BuilderLayout spaces={getDocumentationSpaces()} steps={steps}>
      <header className="docs-article-header grid gap-3 py-5 sm:gap-4 sm:pt-7 sm:pb-3">
        <p className="min-w-0 text-xs font-semibold uppercase tracking-wide text-link">
          Developer tools
        </p>
        <div className="grid min-w-0 gap-2">
          <h1 className="break-words text-3xl font-semibold tracking-tight sm:text-4xl">
            Import Builder
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            Choose a layout and what to install. Then copy your commands.{" "}
            <strong className="font-medium text-foreground">No files are changed here.</strong>{" "}
            <Link href="/docs/installation" className="text-link underline underline-offset-4">
              Installation guide
            </Link>
          </p>
        </div>
      </header>
      <ImportBuilder entries={entries} />
    </BuilderLayout>
  );
}
