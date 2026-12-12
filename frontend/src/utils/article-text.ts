/**
 * Helpers for turning Tiptap rich-text HTML into clean plain text,
 * e.g. for article-list excerpts. Never renders HTML — text only.
 */

const BLOCK_TAGS =
  /<\/?(p|div|br|li|ul|ol|h[1-6]|blockquote|pre|table|tr|section|article|header|footer)[^>]*>/gi;

const decodeEntitiesFallback = (text: string): string =>
  text
    .replace(/&nbsp;/gi, " ")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_m, code: string) =>
      String.fromCodePoint(Number(code)),
    )
    .replace(/&#x([0-9a-f]+);/gi, (_m, code: string) =>
      String.fromCodePoint(parseInt(code, 16)),
    )
    .replace(/&amp;/gi, "&");

const stripTagsFallback = (html: string): string =>
  decodeEntitiesFallback(
    html
      .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ")
      .replace(BLOCK_TAGS, " ")
      .replace(/<[^>]*>/g, ""),
  );

const parseWithDom = (html: string): string => {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("script, style").forEach((node) => node.remove());
  // Separate block-level elements with a space so words don't run together.
  doc
    .querySelectorAll("p, div, li, h1, h2, h3, h4, h5, h6, blockquote, pre, tr")
    .forEach((node) => node.append(" "));
  doc.querySelectorAll("br").forEach((node) => node.replaceWith(" "));
  return doc.body.textContent ?? "";
};

/** Convert rich-text HTML (or escaped HTML) to collapsed plain text. */
export function htmlToPlainText(html: string | null | undefined): string {
  if (!html) return "";
  let source = html.trim();
  if (!source || source === "<p></p>") return "";

  // Content sometimes arrives entity-escaped ("&lt;p&gt;..."): decode once
  // so the real tags can be stripped instead of leaking into the excerpt.
  if (/&lt;\/?[a-z][^&]*&gt;/i.test(source)) {
    source =
      typeof DOMParser !== "undefined"
        ? parseWithDom(source)
        : decodeEntitiesFallback(source);
  }

  const text =
    typeof DOMParser !== "undefined"
      ? parseWithDom(source)
      : stripTagsFallback(source);

  return text.replace(/\s+/g, " ").trim();
}

/** Plain-text excerpt, truncated at a word boundary where possible. */
export function getExcerpt(
  html: string | null | undefined,
  maxLength = 160,
): string {
  const text = htmlToPlainText(html);
  if (text.length <= maxLength) return text;
  const cut = text.slice(0, maxLength);
  const lastSpace = cut.lastIndexOf(" ");
  const trimmed =
    lastSpace > maxLength * 0.6 ? cut.slice(0, lastSpace) : cut.trimEnd();
  return `${trimmed}…`;
}

/** Rough reading-time estimate based on plain text: ~400 units/minute. */
export function readingMinutes(html: string | null | undefined): number {
  return Math.max(1, Math.round(htmlToPlainText(html).length / 400));
}
