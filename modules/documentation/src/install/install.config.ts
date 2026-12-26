export const registryNamespace = "@feature-kit";
export const registryUrlTemplate = "https://feature-kits.vercel.app/r/{name}.json";
export const testedShadcnVersion = "4.24.1";

export const packageManagers = [
  { id: "pnpm", label: "pnpm", runner: "pnpm dlx" },
  { id: "npm", label: "npm", runner: "npx" },
  { id: "yarn", label: "Yarn", runner: "yarn dlx" },
  { id: "bun", label: "Bun", runner: "bunx" },
] as const;

export type PackageManager = (typeof packageManagers)[number]["id"];
export type InstallLayout = "single" | "monorepo";

export const installLayouts = {
  single: {
    label: "Single app",
    source: "src/features/<kit>/",
    dependencies: "package.json",
    ui: "components.json → existing UI alias",
    context: "Run from the existing application root.",
  },
  monorepo: {
    label: "Monorepo",
    source: "features/<kit>/src/",
    dependencies: "features/<kit>/package.json",
    ui: "Package-qualified feature-local UI aliases",
    context: "Prepare the feature workspace, then run its commands from that workspace.",
  },
} satisfies Record<
  InstallLayout,
  { label: string; source: string; dependencies: string; ui: string; context: string }
>;

export function getRegistryCommand(manager: PackageManager, version = "latest") {
  const runner = packageManagers.find((value) => value.id === manager)?.runner ?? "pnpm dlx";
  return `${runner} shadcn@${version} registry add '${registryNamespace}=${registryUrlTemplate}'`;
}

export function getInstallCommand(manager: PackageManager, itemName: string, version = "latest") {
  const runner = packageManagers.find((value) => value.id === manager)?.runner ?? "pnpm dlx";
  return `${runner} shadcn@${version} add ${registryNamespace}/${itemName}`;
}

export function getInfoCommand(manager: PackageManager, version = "latest") {
  const runner = packageManagers.find((value) => value.id === manager)?.runner ?? "pnpm dlx";
  return `${runner} shadcn@${version} info`;
}

export function getAgentGuidance(
  manager: PackageManager,
  layout: InstallLayout,
  itemName?: string,
  version = "latest",
) {
  const selected = installLayouts[layout];
  return [
    "Inspect the existing React or Next.js project before modifying files.",
    `Project layout: ${selected.label}. Package manager: ${manager}.`,
    `Intended source location: ${selected.source} (adapt it to the actual project aliases and folders).`,
    `Declare dependencies in ${selected.dependencies}. Use the existing Base UI-compatible shadcn components; do not overwrite UI customizations.`,
    layout === "monorepo"
      ? "Configure package-qualified aliases in each feature's components.json, use TypeScript Bundler resolution and expose its source exports. Run the CLI from that feature, then add it as an app workspace dependency and ensure Tailwind scans it."
      : "Keep the app's existing components.json and source directory. Default root aliases import from @/src/features; source-root aliases import from @/features.",
    `Register the namespace using: ${getRegistryCommand(manager, version)}`,
    itemName
      ? `Install only the requested registry item: ${getInstallCommand(manager, itemName, version)}. Review its declared dependencies and files before applying.`
      : "No registry item is selected. Stop after checking the setup and registering the namespace if requested.",
    "Keep product-specific business logic separate. Review all generated changes and run the project's typecheck and build.",
  ].join("\n");
}

/** Project-relative directories only. Commands never interpolate arbitrary shell syntax. */
export function normalizeProjectDirectory(value: string): string | undefined {
  const path = value.trim().replace(/^\.\//, "").replace(/\/+$/, "");
  if (value.trim() === "." || value.trim() === "./") return ".";
  if (!path || !/^[a-zA-Z0-9_. -]+(?:\/[a-zA-Z0-9_. -]+)*$/.test(path)) return undefined;
  if (path.split("/").some((segment) => segment === "." || segment === ".." || !segment.trim()))
    return undefined;
  return path;
}

export function getRegistryJson() {
  return JSON.stringify({ registries: { [registryNamespace]: registryUrlTemplate } }, null, 2);
}

export function getBuilderOutput({
  manager,
  layout,
  workspace,
  source,
  selected,
}: {
  manager: PackageManager;
  layout: InstallLayout;
  workspace: string;
  source: string;
  selected: readonly string[];
}) {
  const cwd = normalizeProjectDirectory(workspace);
  const sourceDirectory = normalizeProjectDirectory(source);
  if (!cwd || !sourceDirectory) return undefined;
  // Registry names are taken only from the published catalog, not free-form text.
  const names = [...new Set(selected)].filter((name) => /^[a-z0-9][a-z0-9-]*$/.test(name));
  const runner = packageManagers.find((option) => option.id === manager)?.runner ?? "pnpm dlx";
  const cwdArgument = `--cwd '${cwd}'`;
  const setup = `${getRegistryCommand(manager)} ${cwdArgument}`;
  const selection = names.map((name) => `${registryNamespace}/${name}`).join(" ");
  const preview = selection
    ? `${runner} shadcn@latest add ${selection} ${cwdArgument} --dry-run`
    : undefined;
  const install = selection ? `${runner} shadcn@latest add ${selection} ${cwdArgument}` : undefined;
  const projectInfo = `${runner} shadcn@latest info ${cwdArgument}`;
  const agent = [
    "Inspect the existing React or Next.js repository before making changes.",
    `Project layout: ${installLayouts[layout].label}. Package manager: ${manager}.`,
    `Run from the repository root. Target workspace: ${cwd}. Intended feature source directory relative to that workspace: ${sourceDirectory}.`,
    `Inspect the selected workspace with: ${projectInfo}`,
    "Confirm it has a Base UI-compatible shadcn components.json and valid aliases. Preserve its theme and UI components. Do not initialize or replace a working design system.",
    ...(layout === "monorepo"
      ? [
          "Ensure the feature workspace is declared in the workspace configuration and has its own package.json and components.json. Use package-qualified feature-local components and UI aliases, Bundler resolution, local CSS and utility paths. Install different kits separately, expose their source exports, register workspace dependencies, and configure the consuming app's Tailwind source scan and transpilePackages as needed.",
        ]
      : [
          "Keep source and dependencies inside the selected application. Use @/src/features for a root alias or @/features for a source-root alias.",
        ]),
    `Register the Feature Kit namespace: ${setup}`,
    ...(preview && install
      ? [
          `Preview the selected registry entries: ${preview}`,
          "Choose only the required kit/core/plugin/block entries. Full kits bundle their declared dependency graph; optional plugins remain separate. Review all file targets, registry dependencies and npm dependencies. The registry declares file placement; do not blindly relocate files or pass --overwrite. Reconcile the intended source directory with those targets before installation.",
          `After reviewing the preview, install only the selected entries: ${install}`,
        ]
      : [
          "No registry entry is selected. Stop after checking the setup and registering the namespace. Do not fabricate or install unpublished kits.",
        ]),
    "Review the resulting diff, preserve unrelated project files, and run the existing typecheck and build.",
  ].join("\n");
  return {
    cwd,
    sourceDirectory,
    setup,
    preview,
    install,
    projectInfo,
    agent,
    json: getRegistryJson(),
    names,
  };
}

/**
 * Opt-in conversion for an authored shell card consisting exclusively of the
 * supported, canonical shadcn CLI commands. Other shell scripts and arbitrary
 * source never enter this path. Preserve the exact command tail and spacing.
 */
export function getAuthoredInstallCommandSource(source: string, manager: PackageManager) {
  const lines = source.split("\n");
  const nonempty = lines.filter((line) => line.trim());
  if (
    !nonempty.length ||
    !nonempty.every((line) =>
      /^pnpm dlx shadcn@(?:latest|\d+(?:\.\d+)+) (?:add|info|registry add|search|view|init)(?: |$)/.test(
        line,
      ),
    )
  ) {
    return undefined;
  }
  const runner = packageManagers.find((option) => option.id === manager)?.runner ?? "pnpm dlx";
  return lines.map((line) => line.replace(/^pnpm dlx (?=shadcn@)/, `${runner} `)).join("\n");
}
