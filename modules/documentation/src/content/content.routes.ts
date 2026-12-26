/** Public guides have peer scopes while their authored MDX paths stay stable. */
const routePrefixes = [
  ["/docs/plugins", "/plugins"],
  ["/docs/components", "/components"],
  ["/docs/kits/field-kit", "/kits/field-kit/guide"],
  ["/docs/kits/form-kit", "/kits/form-kit/guide"],
] as const;

function remap(path: string, reverse: boolean): string {
  const suffixStart = path.search(/[?#]/);
  const pathname = suffixStart === -1 ? path : path.slice(0, suffixStart);
  const suffix = suffixStart === -1 ? "" : path.slice(suffixStart);
  for (const [source, target] of routePrefixes) {
    const from = reverse ? target : source;
    const to = reverse ? source : target;
    if (pathname === from || pathname.startsWith(`${from}/`)) {
      return `${to}${pathname.slice(from.length)}${suffix}`;
    }
  }
  return path;
}

export function toPublicDocumentationPath(path: string): string {
  return remap(path, false);
}

export function toSourceDocumentationPath(path: string): string {
  return remap(path, true);
}
