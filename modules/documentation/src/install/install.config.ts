export const registryNamespace = "@feature-kit";
export const registryUrlTemplate = "https://feature-kits.vercel.app/r/{name}.json";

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
    ui: "Shared UI workspace",
    context: "Prepare the feature workspace, then run its commands from that workspace.",
  },
} satisfies Record<
  InstallLayout,
  { label: string; source: string; dependencies: string; ui: string; context: string }
>;

export function getRegistryCommand(manager: PackageManager) {
  const runner = packageManagers.find((value) => value.id === manager)?.runner ?? "pnpm dlx";
  return `${runner} shadcn@latest registry add '${registryNamespace}=${registryUrlTemplate}'`;
}

export function getInstallCommand(manager: PackageManager, itemName: string) {
  const runner = packageManagers.find((value) => value.id === manager)?.runner ?? "pnpm dlx";
  return `${runner} shadcn@latest add ${registryNamespace}/${itemName}`;
}

export function getAgentGuidance(
  manager: PackageManager,
  layout: InstallLayout,
  itemName?: string,
) {
  const selected = installLayouts[layout];
  return [
    "Inspect the existing React or Next.js project before modifying files.",
    `Project layout: ${selected.label}. Package manager: ${manager}.`,
    `Intended source location: ${selected.source} (adapt it to the actual project aliases and folders).`,
    `Declare dependencies in ${selected.dependencies}. Use the existing Base UI-compatible shadcn components; do not overwrite UI customizations.`,
    layout === "monorepo"
      ? "Confirm the workspace is registered and its components.json resolves the shared UI package before running the CLI."
      : "Keep the app's existing components.json and source directory.",
    `Register the namespace using: ${getRegistryCommand(manager)}`,
    itemName
      ? `Install only the requested registry item: ${getInstallCommand(manager, itemName)}. Review its declared dependencies and files before applying.`
      : "No Feature Kit item is published yet. Stop after checking the setup and registering the namespace if requested.",
    "Keep product-specific business logic separate. Review all generated changes and run the project's typecheck and build.",
  ].join("\n");
}
