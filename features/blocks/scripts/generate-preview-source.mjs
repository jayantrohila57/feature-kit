import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const registry = JSON.parse(await readFile(resolve(packageRoot, "registry.json"), "utf8"));
const entries = registry.items.filter((item) => item.meta?.featureKit?.layout === "single");
const sources = {};
for (const item of entries) {
  sources[item.name.replace(/^block-/, "")] = await readFile(
    resolve(packageRoot, `src/${item.name}.tsx`),
    "utf8",
  );
}
const output = resolve(
  packageRoot,
  "../../modules/documentation/src/preview/preview.blocks.source.generated.ts",
);
const content = `// Generated from canonical block source. Registry JSON is the installable source of truth.\nexport const blockSources = ${JSON.stringify(sources, null, 2)} as const;\n`;
if (process.argv.includes("--check")) {
  if ((await readFile(output, "utf8")) !== content)
    throw new Error("Generated block source is out of date. Run pnpm registry:build.");
} else await writeFile(output, content);
