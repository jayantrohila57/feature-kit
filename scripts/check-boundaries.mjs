import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const layers = ["packages", "features", "modules", "apps"];
const workspaces = new Map();

for (const [rank, layer] of layers.entries()) {
  for (const entry of readdirSync(join(root, layer), { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
    const manifest = join(root, layer, entry.name, "package.json");
    if (!existsSync(manifest)) continue;
    const pkg = JSON.parse(readFileSync(manifest, "utf8"));
    if (!pkg.name || workspaces.has(pkg.name)) throw new Error(`Invalid workspace: ${manifest}`);
    workspaces.set(pkg.name, { rank, layer, pkg });
  }
}

const graph = new Map();
for (const [name, { rank, layer, pkg }] of workspaces) {
  const deps = {
    ...pkg.dependencies,
    ...pkg.devDependencies,
    ...pkg.optionalDependencies,
    ...pkg.peerDependencies,
  };
  const edges = [];
  for (const [dep, version] of Object.entries(deps)) {
    const target = workspaces.get(dep);
    if (!target) {
      if (version.startsWith("workspace:")) throw new Error(`${name}: missing workspace ${dep}`);
      continue;
    }
    if (!version.startsWith("workspace:")) throw new Error(`${name}: use workspace: for ${dep}`);
    if (target.rank > rank || target.layer === "apps") {
      throw new Error(`Invalid layer dependency: ${name} (${layer}) -> ${dep} (${target.layer})`);
    }
    edges.push(dep);
  }
  graph.set(name, edges);
}

const visiting = new Set();
const visited = new Set();
function visit(name, path = []) {
  if (visiting.has(name))
    throw new Error(`Circular workspace dependency: ${[...path, name].join(" -> ")}`);
  if (visited.has(name)) return;
  visiting.add(name);
  for (const dep of graph.get(name) ?? []) visit(dep, [...path, name]);
  visiting.delete(name);
  visited.add(name);
}
for (const name of graph.keys()) visit(name);
console.log(`Architecture boundaries passed (${graph.size} workspaces)`);
