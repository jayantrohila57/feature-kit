import { toSourceDocumentationPath } from "../content/content.routes";
import { registryNamespace, registryUrlTemplate } from "../install/install.config";
import type { ConsumerAlias } from "./preview.consumer-code";

const origin = "https://feature-kits.vercel.app";

export function getExampleAgentPrompt({
  title,
  code,
  pathname,
  items,
  alias,
}: {
  title: string;
  code: string;
  pathname: string;
  items: readonly string[];
  alias?: ConsumerAlias;
}) {
  const names = [...new Set(items)];
  pathname = toSourceDocumentationPath(pathname);
  const guide = pathname.match(/^\/kits\/(field-kit|form-kit)(?:-workspace)?$/)?.[1];
  const markdownPath = pathname.startsWith("/docs")
    ? pathname.replace(/^\/docs(?=\/|$)/, "/api/docs/markdown")
    : guide
      ? `/api/docs/markdown/kits/${guide}`
      : "/api/docs/markdown";
  return [
    `Implement the Feature Kit example "${title}" in my existing React or Next.js project.`,
    "",
    "Read the source of truth before installing:",
    `- Documentation: ${origin}${markdownPath}`,
    `- Registry: ${origin}/r/registry.json`,
    `- Installation: ${origin}/api/docs/markdown/installation`,
    `- Optional agent skills: ${origin}/skills/feature-kit/SKILL.md, ${origin}/skills/field-kit/SKILL.md, ${origin}/skills/form-kit/SKILL.md`,
    "",
    "Inspect the actual project layout, package manager, components.json, UI primitives, TypeScript aliases and workspace structure. Preserve the existing Base UI-compatible shadcn design system. Do not overwrite existing components or initialize a replacement application.",
    `Register or merge the namespace ${registryNamespace} with ${registryUrlTemplate}. Use the native shadcn CLI for the detected package manager.`,
    ...(alias
      ? [
          `Selected source copy target: ${alias === "workspace" ? "workspace packages with the documented public exports" : alias === "source" ? "source-root @/features alias" : "project-root @/src/features alias"}. Respect that target or deliberately adapt the imports to the detected project.`,
        ]
      : []),
    `Single app: run the CLI from the app root and install ${names.map((name) => `${registryNamespace}/${name}`).join(", ")}.`,
    `Monorepo: use the corresponding workspace entries (${names.map((name) => `${registryNamespace}/${name}-workspace`).join(", ")}) in their own kit workspace(s). Keep different full kits in separate workspaces, with package-qualified aliases, source exports, app dependencies and Tailwind scanning.`,
    "For configuration adapters and blocks that depend on other kit workspaces, install separate prerequisite kits first and expose their public exports. Inspect every registry item metadata and documentation; do not duplicate their files.",
    "Run shadcn info first and add with --dry-run from the intended target. Review the registry targets and dependencies, then apply without --overwrite. Adapt the imports to the installed entry points; partial installs do not include the full kit barrel.",
    "",
    "Reproduce the example behavior, not its demo data. Keep real application logic, data fetching and authorization in the surrounding app. Use the existing design tokens and copy no unrelated demo infrastructure.",
    "Verify the interaction and applicable field states, keyboard focus, validation and recovery. Run the existing typechecks and build. Report what changed and what could not be verified.",
    "",
    "Reference example (adapt to the existing project):",
    code,
  ].join("\n");
}
