import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const { toPublicDocumentationPath } = await import("../src/content/content.routes.ts");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const previews = path.join(root, "modules/documentation/src/preview");
const docs = path.join(root, "apps/web/content/docs");
const output = path.join(root, "apps/web/public/examples");
const check = process.argv.includes("--check");
const documents = [];

async function walk(directory) {
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) await walk(absolute);
    else if (entry.name.endsWith(".mdx")) {
      const slug = path
        .relative(docs, absolute)
        .replace(/\.mdx$/, "")
        .replace(/(^|\/)index$/, "");
      const body = await fs.readFile(absolute, "utf8");
      documents.push({ markdown: ["/api/docs/markdown", slug].filter(Boolean).join("/"), body });
    }
  }
}

async function sync(file, content) {
  let previous;
  try {
    previous = await fs.readFile(file, "utf8");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  if (previous === content) return;
  if (check) throw new Error(`Generated example out of date: ${path.relative(root, file)}`);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, content);
}

await walk(docs);
const items = [];
const expected = new Set(["index.json"]);
for (const filename of (await fs.readdir(previews)).sort()) {
  if (
    !filename.startsWith("preview.") ||
    !filename.endsWith(".tsx") ||
    filename === "preview.panel.tsx"
  )
    continue;
  const source = await fs.readFile(path.join(previews, filename), "utf8");
  const exported = [...source.matchAll(/^export function ([A-Za-z][A-Za-z0-9]*)\(/gm)].map(
    (match) => match[1],
  );
  const used = exported.filter((name) =>
    documents.some((doc) => new RegExp(`<${name}(?=[\\s/>])`).test(doc.body)),
  );
  if (used.length === 0) continue;
  const name = `${filename.replace(/^preview\./, "")}.txt`;
  const related = documents
    .filter((doc) =>
      used.some((component) => new RegExp(`<${component}(?=[\\s/>])`).test(doc.body)),
    )
    .map((doc) => doc.markdown)
    .sort();
  expected.add(name);
  items.push({
    components: used,
    source: `/examples/${name}`,
    documentation: related,
    publicDocumentation: related.map((markdown) =>
      toPublicDocumentationPath(markdown.replace(/^\/api\/docs\/markdown(?=\/|$)/, "/docs")),
    ),
  });
  await sync(path.join(output, name), source);
}
await sync(
  path.join(output, "index.json"),
  `${JSON.stringify(
    {
      description:
        "Original interactive reference examples. These files are documentation source, not installable registry entries. Read associated Markdown and use the published registry to install controls. Adapt repo-local imports and replace mock data with your application logic.",
      items,
    },
    null,
    2,
  )}\n`,
);
for (const entry of await fs.readdir(output, { withFileTypes: true })) {
  if (
    entry.isFile() &&
    !expected.has(entry.name) &&
    (entry.name.endsWith(".tsx.txt") || entry.name.endsWith(".json"))
  ) {
    if (check) throw new Error(`Stale generated example: ${entry.name}`);
    await fs.unlink(path.join(output, entry.name));
  }
}
console.log(`Verified ${items.length} example source files with documentation references`);
