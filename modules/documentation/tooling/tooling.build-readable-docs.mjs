import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { remarkHeading } from "fumadocs-core/mdx-plugins";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { parse } from "yaml";
import { createPreviewCapture } from "./tooling.capture-previews.mjs";
import { attributes, cleanText, codeSymbols, walk } from "./tooling.markdown-ast.mjs";

const { toPublicDocumentationPath } = await import("../src/content/content.routes.ts");
const { fieldPluginSlug, getFieldPluginCategory, isFieldPlugin } = await import(
  "../../registry/src/field-plugins.ts"
);

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const docs = path.join(root, "apps/web/content/docs");
const readJson = async (name) => JSON.parse(await fs.readFile(path.join(root, name), "utf8"));
const registry = new Map(
  (await readJson("apps/web/public/r/registry.json")).items.map((item) => [item.name, item]),
);
const capture = createPreviewCapture(root, await readJson("apps/web/public/examples/index.json"));
const {
  getInfoCommand,
  getRegistryCommand,
  getInstallCommand,
  getRegistryJson,
  testedShadcnVersion,
} = await import("../src/install/install.config.ts");
const { getConsumerCode, consumerAliases } = await import(
  "../src/preview/preview.consumer-code.ts"
);
const { getExampleAgentPrompt } = await import("../src/preview/preview.agent-prompt.ts");
const processor = unified().use(remarkParse).use(remarkMdx).use(remarkGfm).use(remarkHeading);
const check = process.argv.includes("--check");
const markdown = {};
const search = [];
const stats = { previews: 0, cards: 0 };
const link = (label, href) =>
  `[${label.replaceAll("[", "\\[").replaceAll("]", "\\]")}](${toPublicDocumentationPath(href)})`;
function fence(code, language = "") {
  const ticks = "`".repeat(Math.max(2, ...(code.match(/`+/g) ?? []).map((run) => run.length)) + 1);
  return `${ticks}${language}\n${code}\n${ticks}`;
}
function commands(name, layout, version = "latest") {
  const item = registry.get(name);
  if (!item) throw new Error(`Unknown registry item ${name}`);
  const cwd = layout === "single" ? "." : `features/${item.meta.featureKit.kit}`;
  const suffix = ` --cwd '${cwd}'`;
  return [
    `${layout === "single" ? "**Single app**" : "**Monorepo**"} — ${link(name, `/r/${name}.json`)}`,
    ...(item.meta.workspacePrerequisites?.length
      ? [
          `Prerequisite workspace exports: ${item.meta.workspacePrerequisites.map((name) => `\`${name}\``).join(", ")}. Follow the [workspace setup](/docs/installation#monorepo) before installing.`,
        ]
      : []),
    fence(
      [
        getInfoCommand("pnpm", version) + suffix,
        getRegistryCommand("pnpm", version) + suffix,
        `${getInstallCommand("pnpm", name, version)}${suffix} --dry-run`,
        getInstallCommand("pnpm", name, version) + suffix,
      ].join("\n"),
      "sh",
    ),
  ].join("\n\n");
}
function card(name, href) {
  const item = registry.get(name);
  if (!item) throw new Error(`Unknown RegistryCards item: ${name}`);
  return [
    `**${href ? link(item.title, href) : item.title}** — ${item.description}`,
    commands(name, "single"),
    commands(`${name}-workspace`, "monorepo"),
  ].join("\n\n");
}
function previewText(descriptor, url, symbols) {
  stats.previews++;
  const {
    title,
    code,
    language = "tsx",
    filename,
    registryItems = [],
    agentPrompt,
    consumerAliases: aliases,
    sourceHref,
    sourceLabel,
    referenceHref,
  } = descriptor;
  if (typeof title !== "string" || typeof code !== "string")
    throw new Error("Invalid preview descriptor");
  const result = [
    `**Example: ${title}**`,
    `[Interactive preview](${url})${referenceHref ? ` · ${link("Original reference source (not a registry install)", referenceHref)}` : ""}`,
  ];
  for (const alias of aliases ? consumerAliases : [{ value: "root", label: "Code" }]) {
    const selectedCode = aliases ? getConsumerCode(code, alias.value) : code;
    for (const symbol of codeSymbols(selectedCode)) symbols.add(symbol);
    const items = [...new Set(registryItems)].map((name) =>
      aliases && alias.value === "workspace" ? `${name}-workspace` : name,
    );
    const sources = [
      ...(sourceHref ? [link(sourceLabel ?? "Original example source", sourceHref)] : []),
      ...(!sourceHref || aliases
        ? items.map((name) => {
            const item = registry.get(name);
            if (!item) throw new Error(`Unknown preview registry source: ${name}`);
            return link(item.title, `/r/${name}.json`);
          })
        : []),
    ];
    result.push(`**${alias.label}${filename ? ` — ${filename}` : ""}**`);
    if (sources.length) result.push(sources.join(" · "));
    result.push(fence(selectedCode, language));
    const customPrompt =
      typeof agentPrompt === "function"
        ? agentPrompt(selectedCode, aliases ? alias.value : undefined)
        : agentPrompt;
    const prompt =
      customPrompt ??
      (registryItems.length
        ? getExampleAgentPrompt({
            title,
            code: selectedCode,
            pathname: url,
            items: registryItems,
            ...(aliases ? { alias: alias.value } : {}),
          })
        : null);
    if (prompt) result.push("**Agent prompt**", fence(prompt, "text"));
  }
  return result.join("\n\n");
}
function contextFor(slug) {
  if (slug === "plugins" || slug.startsWith("plugins/")) return "Plugins";
  if (slug === "components" || slug.startsWith("components/")) return "Components";
  if (slug.startsWith("kits/field-kit")) return "Field Kit";
  if (slug.startsWith("kits/form-kit")) return "Form Kit";
  if (slug.startsWith("kits/breadcrumbs-kit")) return "Breadcrumbs Kit";
  if (slug.startsWith("kits/uploader-kit")) return "Uploader Kit";
  if (slug.startsWith("kits/action-kit")) return "Action Kit";
  if (slug.startsWith("kits/shell-kit")) return "Shell Kit";
  return "Documentation";
}
async function renderDocument(filename) {
  const slug = path
    .relative(docs, filename)
    .replace(/\.mdx$/, "")
    .replace(/(^|\/)index$/, "");
  const url = toPublicDocumentationPath(["/docs", slug].filter(Boolean).join("/"));
  const raw = await fs.readFile(filename, "utf8");
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(raw);
  if (!match) throw new Error(`Missing frontmatter: ${filename}`);
  const meta = parse(match[1]);
  if (typeof meta.title !== "string" || typeof meta.description !== "string")
    throw new Error(`Missing title/description: ${filename}`);
  const body = raw.slice(match[0].length);
  const tree = processor.parse(body);
  processor.runSync(tree);
  const symbols = new Set();
  walk(tree, (node) => {
    if (node.type === "code") for (const symbol of codeSymbols(node.value)) symbols.add(symbol);
  });
  const sections = [{ title: "", anchor: "", paragraphs: [] }];
  let section = sections[0];
  async function children(node) {
    const parts = [];
    for (const child of node.children) parts.push(await render(child));
    return parts.join("\n\n");
  }
  async function render(node) {
    // Removing an MDX wrapper also removes its indentation. Re-emit the
    // semantic code value to keep the exact content of nested authored fences.
    if (node.type === "code" && node.position.start.column > 1) {
      return fence(node.value, [node.lang, node.meta].filter(Boolean).join(" "));
    }
    if (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") {
      const props = attributes(node);
      switch (node.name) {
        case "PluginCatalog":
          return [...registry.values()]
            .filter(
              (item) =>
                isFieldPlugin(item) &&
                item.meta?.featureKit?.layout === "single" &&
                getFieldPluginCategory(item) === props.category,
            )
            .map((item) => card(item.name, `/plugins/${fieldPluginSlug(item)}`))
            .join("\n\n");
        case "RegistryCards":
          stats.cards++;
          return [
            "Choose only the registry capabilities you need. Inspect the existing project, review the dry run, then apply without overwriting custom components. See [installation](/docs/installation) for the matching alias and workspace setup.",
            ...props.names.map((name) => card(name, props.hrefByName?.[name])),
          ].join("\n\n");
        case "DocsLinkCards":
          return children(node);
        case "DocsLinkCard":
          return `- ${link(props.title, props.href)}${props.meta ? ` (${props.meta})` : ""}: ${props.description}`;
        case "DocsCallout":
          return `**${(props.variant ?? "note").replace(/^./, (c) => c.toUpperCase())}${props.title ? `: ${props.title}` : ""}**\n\n${await children(node)}`;
        case "Steps": {
          const steps = [];
          for (const [index, step] of node.children.entries())
            steps.push(
              `**Step ${index + 1}: ${attributes(step).title}**\n\n${await children(step)}`,
            );
          return steps.join("\n\n");
        }
        case "Step":
          return `**${props.title}**\n\n${await children(node)}`;
        case "details":
          return children(node);
        case "summary":
          return `**${cleanText(node).trim()}**`;
        case "InstallPanel":
          if (!props.quickStart) throw new Error("Unsupported install panel");
          return [
            "**Register, preview and install a text field**",
            "Use the tested shadcn CLI. Merge the following namespace into your existing components.json; registration alone does not install source.",
            fence(getRegistryJson(), "json"),
            commands("field-text", "single", testedShadcnVersion),
            commands("field-text-workspace", "monorepo", testedShadcnVersion),
            "Choose one layout; prepare the separate workspace and public exports before monorepo installation. Review the Git diff, confirm imports match the selected alias, and run the consumer's typecheck and build. Never overwrite customized components. Use direct plugin imports:",
            fence('import { TextField } from "@/src/features/field-kit/fields/field-text";', "tsx"),
            "For a source-root alias use `@/features/field-kit/fields/field-text`. For the workspace app, use the public export:",
            fence('import { TextField } from "@features/field-kit/fields/text";', "tsx"),
          ].join("\n\n");
        case "DocsPreview":
          return previewText(props, url, symbols);
        default:
          if (capture.has(node.name))
            return previewText(await capture.capture(node.name, props), url, symbols);
          throw new Error(`Unhandled MDX component: ${node.name}`);
      }
    }
    if (["mdxFlowExpression", "mdxTextExpression", "mdxjsEsm"].includes(node.type))
      throw new Error(`Unsupported MDX node: ${node.type}`);
    const start = node.position.start.offset;
    const end = node.position.end.offset;
    // Preserve Markdown delimiters and fenced code; only replace nested MDX.
    const replacements = [];
    for (const child of node.children ?? []) {
      if (child.type.startsWith("mdx") || child.children?.length || child.type === "definition")
        replacements.push({
          start: child.position.start.offset,
          end: child.position.end.offset,
          rendered: await render(child),
        });
    }
    let rendered = body.slice(start, end);
    for (const replacement of replacements.reverse())
      rendered =
        rendered.slice(0, replacement.start - start) +
        replacement.rendered +
        rendered.slice(replacement.end - start);
    // Replace only a parsed Markdown destination, never literal prose or fenced code.
    if (node.type === "link" || node.type === "definition") {
      const href = toPublicDocumentationPath(node.url);
      if (href !== node.url) {
        const delimiter = node.type === "link" ? "](" : "]:";
        const offset = rendered.indexOf(
          node.url,
          rendered.lastIndexOf(delimiter) + delimiter.length,
        );
        if (offset < 0) throw new Error(`Cannot map Markdown destination ${node.url}`);
        rendered = rendered.slice(0, offset) + href + rendered.slice(offset + node.url.length);
      }
    }
    return rendered;
  }
  const parts = [];
  for (const node of tree.children) {
    if (node.type === "heading") {
      section = {
        title: cleanText(node),
        anchor: node.data?.hProperties?.id ?? "",
        paragraphs: [],
      };
      sections.push(section);
    } else {
      const prose = cleanText(node).replace(/\s+/g, " ").trim();
      if (prose) section.paragraphs.push(prose);
    }
    parts.push(await render(node));
  }
  markdown[slug] = `${[`# ${meta.title}`, meta.description, ...parts].join("\n\n")}\n`;
  search.push({
    url,
    title: meta.title,
    description: meta.description,
    context: contextFor(slug),
    sections,
    symbols: [...symbols].sort(),
  });
}
async function files(dir) {
  const result = [];
  for (const entry of (await fs.readdir(dir, { withFileTypes: true })).sort((a, b) =>
    a.name.localeCompare(b.name),
  )) {
    const absolute = path.join(dir, entry.name);
    if (entry.isDirectory()) result.push(...(await files(absolute)));
    else if (entry.name.endsWith(".mdx")) result.push(absolute);
  }
  return result;
}
async function sync(relative, value) {
  const target = path.join(root, relative);
  const content = `${JSON.stringify(value, null, 2)}\n`;
  const previous = await fs.readFile(target, "utf8").catch((error) => {
    if (error.code !== "ENOENT") throw error;
    return "";
  });
  if (content === previous) return;
  if (check) throw new Error(`Generated docs out of date: ${relative}`);
  await fs.writeFile(target, content);
}
try {
  for (const filename of await files(docs)) {
    try {
      await renderDocument(filename);
    } catch (error) {
      throw new Error(`Failed to render ${path.relative(root, filename)}`, { cause: error });
    }
  }
  await sync("modules/documentation/src/markdown/markdown.generated.json", markdown);
  await sync("modules/documentation/src/search/search.generated.json", search);
  console.log(
    `Verified ${search.length} readable docs, ${stats.previews} previews, ${stats.cards} RegistryCards groups`,
  );
} finally {
  capture.close();
}
