import Link from "next/link";
import { formatEuro } from "@/data/fragrances";
import { workshops } from "@/data/workshops";
import styles from "./WorkshopsTeaser.module.css";

const fromPrice = Math.min(...workshops.map((workshop) => workshop.pricePerGuest));

export default function WorkshopsTeaser() {
  return (
    <section className={styles.band} aria-labelledby="workshops-teaser-heading">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>Ateliers · Le Marais</p>
          <h2 id="workshops-teaser-heading" className={styles.title}>
            Spend an afternoon at the perfumer&rsquo;s organ.
          </h2>
          <p className={styles.lead}>
            Join us in our Marais laboratory to smell raw absolutes, learn to read a pyramid, and leave with an
            accord composed by your own hand.
          </p>
        </div>
        <div className={styles.aside}>
          <p className={styles.meta}>
            From {formatEuro(fromPrice)} per guest <span aria-hidden="true">·</span> 1–6 guests
          </p>
          <Link href="/workshops/" className={styles.cta}>
            Book an Atelier Session <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
