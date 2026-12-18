import type { Metadata } from "next";
import PagePlaceholder from "@/components/PagePlaceholder";
import { openGraph } from "@/lib/seo";

const DESCRIPTION =
  "Compose a bespoke Maison Verre formula — choose a top, heart and base from our curated organ of raw materials.";

export const metadata: Metadata = {
  title: "Create a Scent",
  description: DESCRIPTION,
  alternates: { canonical: "/create/" },
  openGraph: openGraph({ title: "Create a Scent — Maison Verre", description: DESCRIPTION, url: "/create/" }),
};

export default function CreatePage() {
  return (
    <PagePlaceholder
      eyebrow="Bespoke Atelier"
      title={
        <>
          Create a scent of <em>your own</em>.
        </>
      }
      lede="Choose a top, a heart and a base from our curated organ of raw materials — from Calabrian bergamot to Florentine orris butter. The formula studio opens here soon."
      cta={{ label: "Book a Private Atelier", href: "/workshops/" }}
    />
  );
}
