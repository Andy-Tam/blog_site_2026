import { useEffect } from "react";
import {
  absoluteUrl,
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
  DEFAULT_TITLE,
  SITE_NAME,
} from "../config/site";

export interface SeoOptions {
  /** Full document title. Defaults to the site title. */
  title?: string;
  description?: string;
  /** Site-relative canonical path, e.g. "/articles". */
  path?: string;
  /** Set true for private pages (auth, my articles, editor, 404). */
  noindex?: boolean;
  type?: "website" | "article";
  image?: string;
  publishedTime?: string;
  modifiedTime?: string;
  authorName?: string;
  /** JSON-LD structured data object, rendered as a script tag. */
  jsonLd?: Record<string, unknown>;
}

function upsertMeta(
  attr: "name" | "property",
  key: string,
  content: string,
): void {
  let el = document.head.querySelector<HTMLMetaElement>(
    `meta[${attr}="${key}"]`,
  );
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonical(href: string): void {
  let el = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  );
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

const JSON_LD_ID = "seo-json-ld";

/**
 * Runtime SEO for the SPA: updates title, description, canonical,
 * Open Graph / Twitter cards, robots and optional JSON-LD on mount
 * and whenever the options change. Crawlers that execute JS (Google)
 * see these; the static defaults in index.html cover the rest.
 */
export function useSeo(options: SeoOptions): void {
  const {
    title = DEFAULT_TITLE,
    description = DEFAULT_DESCRIPTION,
    path,
    noindex = false,
    type = "website",
    image = DEFAULT_OG_IMAGE,
    publishedTime,
    modifiedTime,
    authorName,
    jsonLd,
  } = options;
  const jsonLdText = jsonLd ? JSON.stringify(jsonLd) : undefined;

  useEffect(() => {
    document.title = title;
    upsertMeta("name", "description", description);
    upsertMeta(
      "name",
      "robots",
      noindex ? "noindex, nofollow" : "index, follow",
    );
    if (path) {
      upsertCanonical(absoluteUrl(path));
    }

    upsertMeta("property", "og:site_name", SITE_NAME);
    upsertMeta("property", "og:type", type);
    upsertMeta("property", "og:title", title);
    upsertMeta("property", "og:description", description);
    upsertMeta("property", "og:image", image);
    if (path) {
      upsertMeta("property", "og:url", absoluteUrl(path));
    }
    if (type === "article") {
      if (publishedTime) {
        upsertMeta("property", "article:published_time", publishedTime);
      }
      if (modifiedTime) {
        upsertMeta("property", "article:modified_time", modifiedTime);
      }
      if (authorName) {
        upsertMeta("property", "article:author", authorName);
      }
    }

    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", title);
    upsertMeta("name", "twitter:description", description);
    upsertMeta("name", "twitter:image", image);

    const existing = document.getElementById(JSON_LD_ID);
    if (jsonLdText) {
      const script =
        existing ??
        Object.assign(document.createElement("script"), { id: JSON_LD_ID });
      script.setAttribute("type", "application/ld+json");
      script.textContent = jsonLdText;
      if (!existing) {
        document.head.appendChild(script);
      }
    } else {
      existing?.remove();
    }
  }, [
    title,
    description,
    path,
    noindex,
    type,
    image,
    publishedTime,
    modifiedTime,
    authorName,
    jsonLdText,
  ]);
}
