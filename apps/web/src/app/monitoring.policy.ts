/** Only public, published routes are reported. Never send query strings or fragments. */
export function publicMonitoringUrl(
  value: string,
  origin: string,
  allowedPaths: readonly string[],
): URL | null {
  try {
    const url = new URL(value);
    if (
      url.origin !== origin ||
      url.username ||
      url.password ||
      !allowedPaths.includes(url.pathname)
    ) {
      return null;
    }
    url.search = "";
    url.hash = "";
    return url;
  } catch {
    return null;
  }
}
