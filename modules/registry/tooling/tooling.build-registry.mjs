#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { pluginRegistry } from "../../../features/plugins/registry.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const CLI = fileURLToPath(import.meta.resolve("shadcn"));
const REGISTRY_SCHEMA = "https://ui.shadcn.com/schema/registry.json";

function runShadcn(root, args) {
  const result = spawnSync(process.execPath, [CLI, ...args], { cwd: root, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0)
    throw new Error(`shadcn ${args[0]} failed (${result.status ?? "signal"})`);
}

function validateFeatureGraph(registry) {
  if (!Array.isArray(registry.items)) throw new Error("Registry items must be an array");
  const byName = new Map();
  for (const item of registry.items) {
    if (
      typeof item.name !== "string" ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.name) ||
      item.name === "registry" ||
      byName.has(item.name)
    ) {
      throw new Error(`Invalid, duplicate, or reserved registry name: ${item.name}`);
    }
    const metadata = item.meta?.featureKit;
    if (
      metadata &&
      (typeof metadata.kit !== "string" ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(metadata.kit) ||
        !["single", "monorepo", "both"].includes(metadata.layout) ||
        (metadata.role !== undefined &&
          !["kit", "core", "plugin", "block"].includes(metadata.role)))
    )
      throw new Error(`Invalid Feature Kit metadata: ${item.name}`);
    byName.set(item.name, item);
  }

  const home = registry.homepage?.replace(/\/$/, "");
  function internalName(dependency) {
    if (dependency.startsWith("@feature-kit/")) return dependency.slice("@feature-kit/".length);
    const prefix = home ? `${home}/r/` : "";
    if (prefix && dependency.startsWith(prefix) && dependency.endsWith(".json")) {
      return dependency.slice(prefix.length, -5);
    }
    return undefined;
  }

  const visiting = new Set();
  const visited = new Set();
  function visit(name, chain) {
    if (visiting.has(name))
      throw new Error(`Registry dependency cycle: ${[...chain, name].join(" -> ")}`);
    if (visited.has(name)) return;
    const item = byName.get(name);
    if (!item) throw new Error(`Missing Feature Kit dependency: ${[...chain, name].join(" -> ")}`);
    visiting.add(name);
    for (const dependency of item.registryDependencies ?? []) {
      const internal = internalName(dependency);
      if (internal !== undefined) {
        const parentLayout = item.meta?.featureKit?.layout ?? "both";
        const dependencyLayout = byName.get(internal)?.meta?.featureKit?.layout ?? "both";
        if (dependencyLayout !== "both" && dependencyLayout !== parentLayout) {
          throw new Error(`Incompatible installation layouts: ${name} -> ${internal}`);
        }
        const parentKit = item.meta?.featureKit?.kit;
        const dependencyKit = byName.get(internal)?.meta?.featureKit?.kit;
        if (
          parentLayout === "monorepo" &&
          parentKit &&
          dependencyKit &&
          parentKit !== dependencyKit
        ) {
          throw new Error(
            `Cross-kit workspace dependency must use a separately installed package: ${name} -> ${internal}`,
          );
        }
        visit(internal, [...chain, name]);
      }
    }
    visiting.delete(name);
    visited.add(name);
  }
  for (const name of byName.keys()) visit(name, []);
}

async function readIfPresent(file) {
  try {
    return await fs.readFile(file, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return undefined;
    throw error;
  }
}

async function syncFile(file, value, check) {
  if ((await readIfPresent(file)) === value) return;
  if (check)
    throw new Error(`Generated registry is out of date: ${file}. Run pnpm registry:build.`);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, value, "utf8");
}

export async function buildRegistry({ root = ROOT, mode = "build" } = {}) {
  const manifest = path.join(root, "registry.json");
  const publicDirectory = path.join(root, "apps/web/public/r");
  const catalogPath = path.join(root, "modules/registry/src/catalog/catalog.generated.json");
  const staging = await fs.mkdtemp(path.join(os.tmpdir(), "feature-kit-registry-"));
  try {
    const plugins = JSON.parse(
      await fs.readFile(path.join(root, "features/plugins/catalog.json"), "utf8"),
    );
    const pluginManifest = pluginRegistry(plugins);
    const presets = JSON.parse(
      await fs.readFile(path.join(root, "features/plugins/presets.json"), "utf8"),
    );
    pluginManifest.items.push(...presets.items);
    await syncFile(
      path.join(root, "features/plugins/registry.json"),
      `${JSON.stringify(pluginManifest, null, 2)}\n`,
      mode !== "build",
    );
    // Let shadcn own its schema, path resolution, include handling, and payload generation.
    runShadcn(root, ["registry", "validate", manifest, "-c", root]);
    runShadcn(root, ["build", manifest, "-o", staging, "-c", root]);
    const registry = JSON.parse(await fs.readFile(path.join(staging, "registry.json"), "utf8"));
    validateFeatureGraph(registry);

    const { include: _include, ...flattened } = registry;
    const catalog = { ...flattened, $schema: REGISTRY_SCHEMA };
    const catalogJson = `${JSON.stringify(catalog, null, 2)}\n`;
    const names = registry.items.map((item) => `${item.name}.json`);
    const outputs = new Map([["registry.json", catalogJson]]);
    for (const name of names) {
      const payload = JSON.parse(await fs.readFile(path.join(staging, name), "utf8"));
      // Native shadcn deliberately copies registry:file and registry:item without
      // alias transformation. Reject raw payloads containing canonical UI imports.
      for (const file of payload.files ?? []) {
        if (
          (file.type === "registry:file" || file.type === "registry:item") &&
          typeof file.content === "string" &&
          /from\s+["']@\/components\/ui\//.test(file.content)
        ) {
          throw new Error(
            `Alias-dependent source must use a transformable registry type: ${name}:${file.path}`,
          );
        }
      }
      outputs.set(name, `${JSON.stringify(payload, null, 2)}\n`);
    }

    if (mode !== "validate") {
      const check = mode === "check";
      await syncFile(catalogPath, catalogJson, check);
      for (const [name, payload] of outputs) {
        await syncFile(path.join(publicDirectory, name), payload, check);
      }
      // Prune old generated payloads only after the complete new registry is valid.
      for (const entry of await fs.readdir(publicDirectory, { withFileTypes: true })) {
        if (entry.isFile() && entry.name.endsWith(".json") && !outputs.has(entry.name)) {
          if (check)
            throw new Error(`Stale registry payload: ${entry.name}. Run pnpm registry:build.`);
          await fs.unlink(path.join(publicDirectory, entry.name));
        }
      }
    }
    console.log(
      `${mode === "build" ? "Built" : "Validated"} ${registry.items.length} registry items`,
    );
  } finally {
    await fs.rm(staging, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const flag = process.argv[2];
  if (flag && flag !== "--validate" && flag !== "--check") {
    throw new Error(`Unknown registry option: ${flag}`);
  }
  await buildRegistry({
    mode: flag === "--validate" ? "validate" : flag === "--check" ? "check" : "build",
  });
}
