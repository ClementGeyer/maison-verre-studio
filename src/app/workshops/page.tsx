import type { Metadata } from "next";
import PagePlaceholder from "@/components/PagePlaceholder";
import { openGraph } from "@/lib/seo";

const DESCRIPTION =
  "Perfumery workshops in our Le Marais studio — an introduction to perfumery, private formula ateliers and evening raw-material tastings.";

export const metadata: Metadata = {
  title: "Workshops",
  description: DESCRIPTION,
  alternates: { canonical: "/workshops/" },
  openGraph: openGraph({ title: "Workshops — Maison Verre", description: DESCRIPTION, url: "/workshops/" }),
};

export default function WorkshopsPage() {
  return (
    <PagePlaceholder
      eyebrow="Le Marais Studio"
      title={
        <>
          Workshops at the <em>perfumer&rsquo;s organ</em>.
        </>
      }
      lede="Intimate sessions in our Le Marais studio, Tuesday to Sunday — from a first introduction to perfumery to a private formula atelier. The January 2027 calendar opens here soon."
    />
  );
}
