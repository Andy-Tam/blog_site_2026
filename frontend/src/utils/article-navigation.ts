/**
 * Where an article detail page should return to. Article links pass
 * `state: { from: pathname + search }` so filters/pagination survive
 * the round trip. Only known internal list paths are accepted, so a
 * crafted state can never become an open redirect.
 */
const RETURN_PATHS = new Set(["/", "/articles", "/articles/my"]);

export function getSafeReturnPath(state: unknown): string | null {
  if (!state || typeof state !== "object") return null;
  const from = (state as { from?: unknown }).from;
  if (typeof from !== "string") return null;
  try {
    const url = new URL(from, "http://internal");
    if (!RETURN_PATHS.has(url.pathname)) return null;
    return `${url.pathname}${url.search}`;
  } catch {
    return null;
  }
}
