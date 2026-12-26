import { getDocumentationPages } from "../content/content.pages";
import {
  getInstallCommand,
  getRegistryCommand,
  registryUrlTemplate,
} from "../install/install.config";

type Page = ReturnType<typeof getDocumentationPages>[number];

function singleLine(text: string) {
  return text.replace(/\s+/g, " ").trim();
}
function pageLink(page: Page, origin: string) {
  const title = singleLine(page.title).replace(/[[\]]/g, "");
  return `- [${title}](${origin}${page.markdownPath})${page.description ? `: ${singleLine(page.description)}` : ""}`;
}
function groupTitle(slug: string) {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/** An index generated from the same documentation source used by the page and Markdown routes. */
export function getLlmsText(origin: string): string {
  const pages = getDocumentationPages();
  const general = pages.filter(
    (page) => !["kits", "components", "blocks", "plugins"].includes(page.slugs[0] ?? ""),
  );
  const components = pages.filter((page) => page.slugs[0] === "components");
  const blocks = pages.filter((page) => page.slugs[0] === "blocks");
  const kitGroups = new Map<string, Page[]>();
  for (const page of pages) {
    if (page.slugs[0] !== "kits" || !page.slugs[1]) continue;
    const kit = page.slugs[1];
    const group = kitGroups.get(kit) ?? [];
    group.push(page);
    kitGroups.set(kit, group);
  }
  const before = ["", "installation", "ai-agents"];
  general.sort((a, b) => {
    const order = (page: Page) => {
      const index = before.indexOf(page.slugs.join("/"));
      return index === -1 ? before.length : index;
    };
    return order(a) - order(b) || a.url.localeCompare(b.url);
  });

  return [
    "# Feature Kit",
    "",
    "> A source-code distribution system for independently installable application features in React and Next.js, built on Base UI-compatible shadcn components.",
    "",
    "The project owns the installed source, UI primitives and domain rules. There is no mandatory Feature Kit runtime service.",
    "Fetch the specific Markdown documents linked below for API contracts, examples and installation guidance. The registry JSON and each item's files, targets and dependencies are authoritative for installation.",
    "The full catalog is discoverable through the registry index; do not invent item identifiers.",
    "",
    "## Install with the native shadcn CLI",
    "",
    `Register @feature-kit using ${registryUrlTemplate} in the target project's components.json.`,
    "Inspect the existing project, identify the package manager and confirm its Base UI-compatible shadcn configuration before writing files.",
    "Single app: use the application root and non-workspace entries. For example:",
    "",
    "    pnpm dlx shadcn@latest info --cwd '.'",
    `    ${getRegistryCommand("pnpm")} --cwd '.'`,
    `    ${getInstallCommand("pnpm", "field-text")} --cwd '.' --dry-run`,
    `    ${getInstallCommand("pnpm", "field-text")} --cwd '.'`,
    "",
    "Monorepo: use the selected feature's own configured workspace and the -workspace item variant. For example:",
    "",
    "    pnpm dlx shadcn@latest info --cwd 'features/field-kit'",
    `    ${getRegistryCommand("pnpm")} --cwd 'features/field-kit'`,
    `    ${getInstallCommand("pnpm", "field-text-workspace")} --cwd 'features/field-kit' --dry-run`,
    `    ${getInstallCommand("pnpm", "field-text-workspace")} --cwd 'features/field-kit'`,
    "",
    "Configure a separate package, package-qualified local aliases, Bundler resolution, appropriate exports and source scanning for each workspace. Do not install two different kits into the same feature's public entry point.",
    "Use the corresponding full kit only when needed; partial installs may require direct file imports rather than the barrel. Review the dry run and resulting diff, preserve existing customized components and run the project's typecheck and build.",
    "For optional MCP integration, follow the AI agents guide. Feature Kit uses the official shadcn MCP server; it does not host its own MCP process.",
    "",
    "## Registry and tooling",
    "",
    `- [Registry index](${origin}/r/registry.json): Available entry names, layout metadata and dependencies. Individual source-bearing payloads are available at /r/{name}.json.`,
    `- [Interactive example source index](${origin}/examples/index.json): Reference implementation source linked to its Markdown page, not registry installs.`,
    `- [Kit catalog](${origin}/kits): Browse full kits and capabilities.`,
    `- [Import Builder](${origin}/import): Select the layout, workspace and entries to generate reviewable CLI commands.`,
    "",
    "## Optional agent skills",
    "",
    `- [Feature Kit skill](${origin}/skills/feature-kit/SKILL.md): Shared registry, project inspection and installation workflow.`,
    `- [Field Kit skill](${origin}/skills/field-kit/SKILL.md): Implementation guidance for standalone and form-controlled fields.`,
    `- [Form Kit skill](${origin}/skills/form-kit/SKILL.md): Implementation guidance for schema-driven form workflows.`,
    "",
    "Skills are optional instructions to review and copy into the coding agent's supported skills directory, not installed automatically with kit source.",
    "",
    "## Documentation (readable Markdown)",
    "",
    ...general.map((page) => pageLink(page, origin)),
    "",
    "## Plugins (readable Markdown)",
    "",
    ...pages.filter((page) => page.slugs[0] === "plugins").map((page) => pageLink(page, origin)),
    "",
    "## Components (readable Markdown)",
    "",
    ...components.sort((a, b) => a.url.localeCompare(b.url)).map((page) => pageLink(page, origin)),
    ...Array.from(kitGroups.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .flatMap(([kit, group]) => [
        "",
        `## ${groupTitle(kit)} (readable Markdown)`,
        "",
        ...group.sort((a, b) => a.url.localeCompare(b.url)).map((page) => pageLink(page, origin)),
      ]),
    "",
    "## Blocks (reference Markdown)",
    "",
    ...blocks.sort((a, b) => a.url.localeCompare(b.url)).map((page) => pageLink(page, origin)),
    "",
  ].join("\n");
}
