import type { Metadata } from "next";
import WorkshopBooking from "@/components/WorkshopBooking";
import { STUDIO_ADDRESS } from "@/data/workshops";
import { openGraph } from "@/lib/seo";
import styles from "./page.module.css";

const DESCRIPTION =
  "Book a private perfumery workshop in our Le Marais studio — an introduction to perfumery, a private formula atelier or an evening raw-materials tasting.";

export const metadata: Metadata = {
  title: "Workshops",
  description: DESCRIPTION,
  alternates: { canonical: "/workshops/" },
  openGraph: openGraph({ title: "Workshops — Maison Verre", description: DESCRIPTION, url: "/workshops/" }),
};

export default function WorkshopsPage() {
  return (
    <div className={styles.wrap}>
      <header className={styles.intro}>
        <div className={styles.introCopy}>
          <p className={styles.eyebrow}>Ateliers · Le Marais</p>
          <h1 className={styles.title}>
            A private session at the <em>perfumer&rsquo;s organ</em>.
          </h1>
          <p className={styles.lede}>
            Small-party workshops in our Le Marais studio, Tuesday to Sunday. Choose an atelier, pick a January 2027
            date and leave with a scent composed by your own hand.
          </p>
        </div>
        <dl className={`${styles.facts} ${styles.introAside}`}>
          <div>
            <dt>Studio</dt>
            <dd>
              {STUDIO_ADDRESS.street}, {STUDIO_ADDRESS.city}
            </dd>
          </div>
          <div>
            <dt>Hours</dt>
            <dd>Tuesday – Sunday · 10:30, 14:00 &amp; 17:30</dd>
          </div>
          <div>
            <dt>Party</dt>
            <dd>1 to 6 guests per booking</dd>
          </div>
        </dl>
      </header>

      <WorkshopBooking />
    </div>
  );
}
