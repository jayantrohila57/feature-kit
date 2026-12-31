/** Public guides have peer scopes while their authored MDX paths stay stable. */
const routePrefixes = [
  ["/docs/plugins", "/plugins"],
  ["/docs/components", "/components"],
  ["/docs/kits/field-kit", "/kits/field-kit/guide"],
  ["/docs/kits/form-kit", "/kits/form-kit/guide"],
  ["/docs/kits/shell-kit", "/kits/shell-kit/guide"],
  ["/docs/kits/action-kit", "/kits/action-kit/guide"],
  ["/docs/kits/uploader-kit", "/kits/uploader-kit/guide"],
  ["/docs/kits/breadcrumbs-kit", "/kits/breadcrumbs-kit/guide"],
  ["/docs/kits/filter-kit", "/kits/filter-kit/guide"],
  ["/docs/kits/pagination-kit", "/kits/pagination-kit/guide"],
  ["/docs/kits/listing-kit", "/kits/listing-kit/guide"],
] as const;

function remap(path: string, reverse: boolean): string {
  const suffixStart = path.search(/[?#]/);
  const pathname = suffixStart === -1 ? path : path.slice(0, suffixStart);
  const suffix = suffixStart === -1 ? "" : path.slice(suffixStart);
  if (!reverse) {
    for (const prefix of [
      "/docs/kits/field-kit/basic-fields",
      "/kits/field-kit/guide/basic-fields",
    ]) {
      if (pathname === prefix || pathname.startsWith(`${prefix}/`))
        return `/plugins${pathname.slice(prefix.length)}${suffix}`;
    }
    for (const prefix of ["/docs/kits/form-kit/fields", "/kits/form-kit/guide/fields"]) {
      if (pathname === prefix) return `/kits/form-kit/guide/field-binding${suffix}`;
      if (pathname === `${prefix}/optional-plugins`)
        return `/kits/form-kit/guide/plugin-form${suffix}`;
      if (pathname.startsWith(`${prefix}/`))
        return `/plugins${pathname.slice(prefix.length)}${suffix}`;
    }
  }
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
