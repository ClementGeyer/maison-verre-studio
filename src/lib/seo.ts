import type { Metadata } from "next";

export const SITE_NAME = "Maison Verre";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://maisonverre.example";

type OpenGraph = NonNullable<Metadata["openGraph"]>;

/**
 * Next.js replaces (rather than merges) a parent `openGraph` object when a
 * route defines its own, so every page builds on this shared base.
 */
export function openGraph(overrides: OpenGraph): OpenGraph {
  return {
    type: "website",
    locale: "en_GB",
    siteName: SITE_NAME,
    ...overrides,
  };
}
