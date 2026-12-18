import PagePlaceholder from "@/components/PagePlaceholder";
import { formatEuro, fragrances } from "@/data/fragrances";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <PagePlaceholder
      eyebrow="Le Marais · Paris — Grasse"
      title={
        <>
          Perfume, composed <em>slowly</em> by hand.
        </>
      }
      lede="Six signature compositions and a private atelier for scents made to be worn by one. Our full collection, bottle studies and the bespoke formula studio arrive shortly."
      cta={{ label: "Create a Scent", href: "/create/" }}
    >
      <section id="collection" className={styles.collection} aria-labelledby="collection-heading">
        <div className={styles.heading}>
          <h2 id="collection-heading">The Collection</h2>
          <span className={styles.count}>{fragrances.length} signature editions</span>
        </div>
        <ul className={styles.list}>
          {fragrances.map((fragrance) => (
            <li key={fragrance.id}>
              <span className={styles.number}>{fragrance.catalogNumber}</span>
              <span className={styles.name}>
                {fragrance.name}
                <span className={styles.meta}>
                  {fragrance.family} · {fragrance.concentration} {fragrance.concentrationPercent}% ·{" "}
                  {fragrance.notes.top} / {fragrance.notes.heart} / {fragrance.notes.base}
                </span>
              </span>
              <span className={styles.price}>from {formatEuro(fragrance.prices[50])}</span>
            </li>
          ))}
        </ul>
      </section>
    </PagePlaceholder>
  );
}
