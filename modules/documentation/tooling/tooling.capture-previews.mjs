import { existsSync, readFileSync } from "node:fs";
import { createRequire, registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// Only checked-in preview modules are rendered; MDX expressions are never evaluated.
// Replace the leaf panel with a descriptor capture; interactive children are not mounted.
export function createPreviewCapture(root, examples) {
  const require = createRequire(path.join(root, "modules/documentation/package.json"));
  const ts = require("typescript");
  const React = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  const repoUrl = pathToFileURL(`${root}/`).href;
  const modules = new Map();
  const cache = new Map();
  const panelUrl = "feature-kit:preview-descriptor";
  const captureKey = Symbol.for("feature-kit.preview-descriptor");
  const source = (base) => {
    for (const candidate of [
      base,
      `${base}.ts`,
      `${base}.tsx`,
      path.join(base, "index.ts"),
      path.join(base, "index.tsx"),
    ]) {
      if (candidate.startsWith(`${root}/`) && existsSync(candidate) && /\.tsx?$/.test(candidate)) {
        return { url: pathToFileURL(candidate).href, format: "module", shortCircuit: true };
      }
    }
  };
  for (const item of examples.items) {
    const filename = /^\/examples\/([a-z0-9.-]+\.tsx)\.txt$/.exec(item.source)?.[1];
    if (!filename) throw new Error(`Invalid preview source: ${item.source}`);
    for (const component of item.components) {
      if (modules.has(component) && modules.get(component).href !== item.source)
        throw new Error(`Duplicate preview: ${component}`);
      modules.set(component, { filename: `preview.${filename}`, href: item.source });
    }
  }
  const hook = registerHooks({
    resolve(specifier, context, next) {
      if (
        specifier === "./preview.panel" &&
        context.parentURL?.includes("/modules/documentation/src/preview/")
      )
        return { url: panelUrl, shortCircuit: true };
      if (specifier.startsWith("@/components/ui/"))
        return source(
          path.join(root, "packages/ui/src/components", specifier.slice("@/components/ui/".length)),
        );
      if (specifier === "@/lib/utils")
        return source(path.join(root, "packages/ui/src/lib/utils.ts"));
      try {
        return next(specifier, context);
      } catch (error) {
        if (specifier.startsWith(".") && context.parentURL?.startsWith(repoUrl)) {
          const result = source(fileURLToPath(new URL(specifier, context.parentURL)));
          if (result) return result;
        }
        throw error;
      }
    },
    load(url, context, next) {
      if (url === panelUrl)
        return {
          format: "module",
          shortCircuit: true,
          source:
            'export function DocsPreview({children, ...descriptor}) { globalThis[Symbol.for("feature-kit.preview-descriptor")].push(descriptor); return null; }',
        };
      if (url.startsWith(repoUrl) && /\.tsx?$/.test(url) && !url.includes("/node_modules/"))
        return {
          format: "module",
          shortCircuit: true,
          source: ts.transpileModule(readFileSync(fileURLToPath(url), "utf8"), {
            fileName: fileURLToPath(url),
            compilerOptions: {
              module: ts.ModuleKind.ESNext,
              target: ts.ScriptTarget.ESNext,
              jsx: ts.JsxEmit.ReactJSX,
            },
          }).outputText,
        };
      return next(url, context);
    },
  });
  return {
    has: (name) => modules.has(name),
    async capture(name, props) {
      const key = JSON.stringify([name, props]);
      if (cache.has(key)) return cache.get(key);
      const item = modules.get(name);
      if (!item) throw new Error(`Unknown preview ${name}`);
      const module = await import(
        pathToFileURL(path.join(root, "modules/documentation/src/preview", item.filename)).href
      );
      const captured = [];
      globalThis[captureKey] = captured;
      try {
        renderToStaticMarkup(React.createElement(module[name], props));
      } finally {
        delete globalThis[captureKey];
      }
      if (
        captured.length !== 1 ||
        typeof captured[0].code !== "string" ||
        typeof captured[0].title !== "string"
      )
        throw new Error(`Expected one copyable preview: ${key}`);
      const result = { ...captured[0], referenceHref: item.href };
      cache.set(key, result);
      return result;
    },
    close: () => hook.deregister(),
  };
}
