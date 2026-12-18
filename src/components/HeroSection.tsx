import Link from "next/link";
import ApothecaryBottleSvg, { glassTintForFamily } from "@/components/ApothecaryBottleSvg";
import { fragrances } from "@/data/fragrances";
import styles from "./HeroSection.module.css";

const heroFragrance = fragrances[0];

export default function HeroSection() {
  const metadata = [`${fragrances.length} Signature Editions`, "Cold-Pressed Absolutes", "Le Marais Atelier"];

  return (
    <section className={styles.hero} aria-labelledby="hero-heading">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>Parfumerie Botanique · Paris &amp; Grasse</p>
          <h1 id="hero-heading" className={styles.title}>
            Small-batch fragrances compounded <em>by hand</em>.
          </h1>
          <p className={styles.lead}>
            Each Eau de Parfum is blended to order in our Marais laboratory using cold-pressed absolutes from
            Grasse, aged for six weeks in dark glass, and labelled by hand.
          </p>
          <div className={styles.actions}>
            <Link href="/create/" className={styles.primary}>
              Compose Your Scent
            </Link>
            <a href="#collection" className={styles.secondary}>
              Explore Collection
            </a>
          </div>
          <ul className={styles.meta} aria-label="Atelier at a glance">
            {metadata.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <figure className={styles.gallery}>
          <div className={styles.frame}>
            <ApothecaryBottleSvg
              className={styles.bottle}
              glassTint={glassTintForFamily(heroFragrance.family)}
              liquidColor={heroFragrance.liquidTint}
              size="100ml"
              labelTitle={heroFragrance.name}
              labelSubtitle={`${heroFragrance.concentration} · ${heroFragrance.concentrationPercent}%`}
              batchCode="LOT 2612 · MARAIS"
              title={`${heroFragrance.catalogNumber} ${heroFragrance.name} — hand-labelled apothecary bottle`}
            />
            <span className={styles.plate}>
              {heroFragrance.catalogNumber.toUpperCase()} · {heroFragrance.name.toUpperCase()}
            </span>
          </div>
          <figcaption className={styles.caption}>
            <span>Hand-compounded</span>
            <span>50 ml &amp; 100 ml</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
