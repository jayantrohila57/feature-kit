#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const PUBLIC_R = path.join(ROOT, "apps/web/public/r");
const manifestPath = path.join(ROOT, "registry.json");
const registry = JSON.parse(await fs.readFile(manifestPath, "utf8"));
if (!Array.isArray(registry.items)) throw new Error("Registry items must be an array");
const names = registry.items.map((item) => item.name);
if (
  names.some((name) => typeof name !== "string" || !/^[a-z0-9-]+$/.test(name)) ||
  new Set(names).size !== names.length
) {
  throw new Error("Registry item names must be unique lowercase slugs");
}
await fs.mkdir(PUBLIC_R, { recursive: true });
for (const name of await fs.readdir(PUBLIC_R)) {
  if (name.endsWith(".json") && name !== "registry.json" && !names.includes(name.slice(0, -5))) {
    await fs.unlink(path.join(PUBLIC_R, name));
  }
}
if (registry.items.length) {
  const result = spawnSync(
    "pnpm",
    [
      "--filter",
      "@modules/registry",
      "exec",
      "shadcn",
      "build",
      manifestPath,
      "-o",
      PUBLIC_R,
      "-c",
      ROOT,
    ],
    { cwd: ROOT, stdio: "inherit" },
  );
  if (result.status !== 0) process.exit(result.status ?? 1);
}
const publishedRegistry = {
  ...registry,
  $schema: "https://ui.shadcn.com/schema/registry.json",
};
await fs.writeFile(
  path.join(PUBLIC_R, "registry.json"),
  `${JSON.stringify(publishedRegistry, null, 2)}\n`,
);
console.log(`Built ${registry.items.length} registry items`);
