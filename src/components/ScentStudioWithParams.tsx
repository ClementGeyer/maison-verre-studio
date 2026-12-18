"use client";

import { useSearchParams } from "next/navigation";
import ScentStudio from "@/components/ScentStudio";
import { familyFromParam } from "@/data/studio";

/**
 * Reads `?family=` and hands it to the studio. `useSearchParams()` opts this
 * subtree out of static rendering, so it must sit inside a `<Suspense>`
 * boundary (see `src/app/create/page.tsx`) for `output: "export"` builds.
 */
export default function ScentStudioWithParams() {
  const family = familyFromParam(useSearchParams().get("family"));
  // Re-key so changing the query (e.g. client navigation from a fragrance
  // drawer while already on /create/) starts a fresh composition.
  return <ScentStudio key={family ?? "none"} initialFamily={family} />;
}
