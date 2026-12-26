"use client";

import { getRegisteredItem } from "@modules/registry";
import { cn } from "@packages/ui/lib/utils";
import { ChevronRight, FileCode, Folder } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { type ConsumerAlias, getRegistrySourceName } from "./preview.consumer-code";

type PreviewFile = {
  id: string;
  path: string;
  label: string;
  item?: string;
  registryPath?: string;
};
type FileGroup = { label: string; files: PreviewFile[] };

function sourceLanguage(path: string) {
  const extension = path.split(".").at(-1)?.toLowerCase();
  return extension === "ts"
    ? "typescript"
    : extension === "js"
      ? "javascript"
      : (extension ?? "text");
}

/** Registry entries are limited to the capabilities explicitly declared by the example.
 * Native upstream dependencies are not fabricated; published files retain their raw bytes. */
function getPreviewFiles(
  filename: string | undefined,
  language: string,
  items: readonly string[],
  layout: ConsumerAlias,
) {
  const example: PreviewFile = {
    id: "example",
    path: filename ?? `example.${language}`,
    label: filename ?? `example.${language}`,
  };
  const groups: FileGroup[] = [];
  for (const name of new Set(items)) {
    const variant = getRegistrySourceName(name, layout);
    const entry = getRegisteredItem(variant);
    if (!entry?.files?.length) continue;
    const seen = new Set<string>();
    const files = entry.files.flatMap((file) => {
      if (seen.has(file.path)) return [];
      seen.add(file.path);
      const path = (file.target ?? file.path).replace(/^~\//, "");
      return [
        {
          id: `${name}:${file.path}`,
          path,
          label: path.split("/").at(-1) ?? path,
          item: variant,
          registryPath: file.path,
        },
      ];
    });
    groups.push({ label: entry.title ?? entry.name, files });
  }
  return { example, groups };
}

const registryFiles = new Map<string, Promise<unknown>>();
function fetchRegistryFile(file: PreviewFile) {
  if (!file.item || !file.registryPath) return Promise.reject(new Error("No registered source"));
  const name = file.item;
  let payload = registryFiles.get(name);
  if (!payload) {
    payload = fetch(`/r/${encodeURIComponent(name)}.json`).then((response) => {
      if (!response.ok) throw new Error("Registry source unavailable");
      return response.json() as Promise<unknown>;
    });
    registryFiles.set(name, payload);
    void payload.catch(() => registryFiles.delete(name));
  }
  return payload.then((value) => {
    if (
      !value ||
      typeof value !== "object" ||
      !("name" in value) ||
      value.name !== name ||
      !("files" in value) ||
      !Array.isArray(value.files)
    )
      throw new Error("Invalid registry source");
    const source = value.files.find(
      (entry: unknown) =>
        !!entry && typeof entry === "object" && "path" in entry && entry.path === file.registryPath,
    );
    if (!source || typeof source.content !== "string")
      throw new Error("Registry file content unavailable");
    return source.content as string;
  });
}

export function usePreviewFileWorkspace({
  filename,
  language,
  code,
  items,
  alias,
  active,
  selectedFile,
}: {
  filename?: string;
  language: string;
  code: string;
  items?: readonly string[];
  alias: ConsumerAlias;
  active: boolean;
  selectedFile?: string | undefined;
}) {
  const { example, groups } = useMemo(
    () => getPreviewFiles(filename, language, items ?? [], alias),
    [filename, language, items, alias],
  );
  const [selection, setSelection] = useState("example");
  const file =
    groups
      .flatMap((group) => group.files)
      .find((file) => file.id === (selectedFile ?? selection)) ?? example;
  const sourceKey = file.item ? `${file.item}:${file.registryPath}` : "example";
  const [result, setResult] = useState<{ key: string; content?: string; error?: boolean }>();
  const [retry, setRetry] = useState(0);
  const requestKey = `${sourceKey}:${retry}`;
  useEffect(() => {
    if (!active || !file.item) return;
    let cancelled = false;
    void fetchRegistryFile(file)
      .then((content) => {
        if (!cancelled) setResult({ key: requestKey, content });
      })
      .catch(() => {
        if (!cancelled) setResult({ key: requestKey, error: true });
      });
    return () => {
      cancelled = true;
    };
  }, [active, file, requestKey]);
  const current = result?.key === requestKey ? result : undefined;
  return {
    example,
    groups,
    file,
    setSelection,
    source: file.item ? current?.content : code,
    error: file.item ? current?.error : false,
    retry: () => {
      setResult(undefined);
      setRetry((value) => value + 1);
    },
    language: file.item ? sourceLanguage(file.path) : language,
  };
}

type FileTreeNode = { name: string; files: PreviewFile[]; folders: Map<string, FileTreeNode> };
function fileTree(files: PreviewFile[]) {
  const root: FileTreeNode = { name: "", files: [], folders: new Map() };
  for (const file of files) {
    let node = root;
    for (const segment of file.path.split("/").slice(0, -1)) {
      let child = node.folders.get(segment);
      if (!child) {
        child = { name: segment, files: [], folders: new Map() };
        node.folders.set(segment, child);
      }
      node = child;
    }
    node.files.push(file);
  }
  return root;
}
function FileButton({
  file,
  selected,
  onSelect,
}: {
  file: PreviewFile;
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected === file.id}
      title={file.path}
      onClick={() => onSelect(file.id)}
      className={cn(
        "flex min-h-8 w-full min-w-0 items-center gap-1.5 rounded-md px-2 py-1 text-start text-xs hover:bg-hover-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
        selected === file.id && "bg-primary/10 font-medium text-link",
      )}
    >
      <FileCode aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
      <span className="min-w-0 truncate">{file.label}</span>
    </button>
  );
}
function TreeNodes({
  node,
  selected,
  onSelect,
}: {
  node: FileTreeNode;
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <>
      {[...node.folders.values()].map((folder) => (
        <details key={folder.name} open className="group/tree min-w-0">
          <summary className="flex min-h-7 cursor-pointer list-none items-center gap-1.5 rounded-md px-1 text-xs text-muted-foreground focus-visible:outline-ring">
            <ChevronRight aria-hidden className="size-3 shrink-0 group-open/tree:rotate-90" />
            <Folder aria-hidden className="size-3.5 shrink-0" />
            <span className="truncate">{folder.name}</span>
          </summary>
          <div className="ms-2 border-s border-border ps-1">
            <TreeNodes node={folder} selected={selected} onSelect={onSelect} />
          </div>
        </details>
      ))}
      {node.files.map((file) => (
        <FileButton key={file.id} file={file} selected={selected} onSelect={onSelect} />
      ))}
    </>
  );
}

export function PreviewFileExplorer({
  example,
  groups,
  selected,
  onSelect,
}: {
  example: PreviewFile;
  groups: FileGroup[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  if (!groups.length) return null;
  return (
    <>
      <aside
        aria-label="Files"
        className="hidden min-h-0 w-[clamp(160px,25%,240px)] shrink-0 flex-col border-e border-border bg-background @min-[34rem]/preview-panel:flex"
      >
        <div className="shrink-0 border-b border-border bg-background px-3 py-2 text-xs font-medium">
          Files
        </div>
        <div
          className="min-h-0 min-w-0 flex-1 space-y-2 overflow-y-auto supports-[animation-timeline:scroll()]:scroll-fade-y scroll-fade-3 [--scroll-fade-reveal:32px] p-2 focus-visible:scroll-fade-none has-[:focus-visible]:scroll-fade-none forced-colors:scroll-fade-none"
          data-lenis-prevent
        >
          <FileButton file={example} selected={selected} onSelect={onSelect} />
          {groups.map((group) => (
            <details key={group.label} open className="group/files min-w-0">
              <summary className="flex min-h-7 cursor-pointer list-none items-center gap-1.5 rounded-md px-1 text-xs font-medium text-muted-foreground focus-visible:outline-ring">
                <ChevronRight aria-hidden className="size-3 shrink-0 group-open/files:rotate-90" />
                <Folder aria-hidden className="size-3.5 shrink-0" />
                <span className="truncate">{group.label}</span>
              </summary>
              <div className="ms-2 border-s border-border ps-1">
                <TreeNodes node={fileTree(group.files)} selected={selected} onSelect={onSelect} />
              </div>
            </details>
          ))}
        </div>
      </aside>
      <div className="shrink-0 border-b border-border bg-background p-2 @min-[34rem]/preview-panel:hidden">
        <label className="flex items-center gap-2 text-xs font-medium">
          Files
          <select
            aria-label="Select source file"
            value={selected}
            onChange={(event) => onSelect(event.currentTarget.value)}
            className="h-8 min-w-0 flex-1 rounded-md border border-border bg-background px-2 text-xs font-normal"
          >
            <option value={example.id}>{example.path}</option>
            {groups.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.files.map((file) => (
                  <option key={file.id} value={file.id}>
                    {file.path}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
      </div>
    </>
  );
}
