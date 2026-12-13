import { env } from "./env";

/**
 * Public site identity used for canonical URLs, Open Graph tags and
 * JSON-LD. Set VITE_SITE_URL in the hosting environment (Cloudflare
 * Pages) to the real domain, e.g. https://blog.example.com — the
 * fallback below is only a placeholder so local builds still produce
 * absolute URLs. Replace it before launch (see DEPLOYMENT.md).
 */
export const SITE_URL = (
  env.VITE_SITE_URL || "https://antrata.pages.dev"
).replace(/\/+$/, "");

export const SITE_NAME = "ANTRATA";
export const DEFAULT_TITLE = "ANTRATA — 技術、學習與生活隨筆";
export const DEFAULT_DESCRIPTION =
  "ANTRATA — 記錄技術文章、學習筆記，同埋日常思考與生活隨筆。";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.svg`;

/** Absolute URL for a site-relative path such as "/articles". */
export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
