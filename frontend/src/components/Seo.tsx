import type { ReactNode } from "react";
import { useSeo, type SeoOptions } from "../hooks/useSeo";

/**
 * Routes-level SEO wrapper: applies the given metadata while the
 * wrapped page is mounted, so pages themselves stay untouched.
 */
export default function Seo({
  seo,
  children,
}: {
  seo: SeoOptions;
  children: ReactNode;
}) {
  useSeo(seo);
  return <>{children}</>;
}
