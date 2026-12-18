import type { Metadata } from "next";
import { Suspense } from "react";
import ScentStudio from "@/components/ScentStudio";
import ScentStudioWithParams from "@/components/ScentStudioWithParams";
import { openGraph } from "@/lib/seo";

const DESCRIPTION =
  "Compose a bespoke Maison Verre formula — choose a scent family, a top, heart and base from our organ of raw materials, your flacon and an engraved cotton label.";

export const metadata: Metadata = {
  title: "Create a Scent",
  description: DESCRIPTION,
  alternates: { canonical: "/create/" },
  openGraph: openGraph({ title: "Create a Scent — Maison Verre", description: DESCRIPTION, url: "/create/" }),
};

export default function CreatePage() {
  return (
    // The fallback is the full studio with no family pre-selected, so the
    // statically exported HTML is complete; the client then re-renders with
    // any `?family=` value from the URL.
    <Suspense fallback={<ScentStudio initialFamily={null} />}>
      <ScentStudioWithParams />
    </Suspense>
  );
}
