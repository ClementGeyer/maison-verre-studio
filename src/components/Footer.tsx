import Link from "next/link";
import styles from "./Footer.module.css";

const NAV_LINKS = [
  { label: "Collection", href: "/#collection" },
  { label: "Create a Scent", href: "/create/" },
  { label: "Workshops", href: "/workshops/" },
  { label: "Book an Atelier", href: "/workshops/" },
] as const;

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.grid}>
          <section className={styles.brand} aria-labelledby="footer-brand">
            <h2 id="footer-brand" className={styles.wordmark}>
              MAISON VERRE
            </h2>
            <p className={styles.blurb}>
              A private scent atelier in Le Marais. Small-batch eaux de parfum and extraits, composed by hand
              from raw materials sourced between Grasse and the wider world — and bespoke formulas made to
              be worn by one.
            </p>
          </section>

          <nav className={styles.column} aria-labelledby="footer-nav">
            <h2 id="footer-nav" className={styles.heading}>
              Navigation
            </h2>
            <ul className={styles.list}>
              {NAV_LINKS.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className={styles.link}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <section className={styles.column} aria-labelledby="footer-visit">
            <h2 id="footer-visit" className={styles.heading}>
              Visit
            </h2>
            <address className={styles.address}>
              <span className={styles.place}>Atelier — Le Marais</span>
              14 rue des Blancs-Manteaux
              <br />
              75004 Paris, France
            </address>
            <address className={styles.address}>
              <span className={styles.place}>Laboratoire — Grasse</span>
              7 chemin des Distilleries
              <br />
              06130 Grasse, France
            </address>
            <p className={styles.hours}>
              Tuesday – Sunday
              <br />
              <span className={styles.mono}>11:00 – 19:00</span>
              <br />
              <span className={styles.muted}>Closed Mondays</span>
            </p>
          </section>

          <section className={styles.column} aria-labelledby="footer-contact">
            <h2 id="footer-contact" className={styles.heading}>
              Contact
            </h2>
            <ul className={styles.list}>
              <li>
                <a href="mailto:bonjour@maisonverre.example" className={styles.link}>
                  bonjour@maisonverre.example
                </a>
              </li>
              <li className={styles.muted}>Private appointments by request.</li>
            </ul>
          </section>
        </div>

        <div className={styles.bottom}>
          <p className={styles.legal}>
            © <span className={styles.mono}>2026</span> Maison Verre
          </p>
          <p className={styles.note}>Concept showcase built with Next.js — fictional brand &amp; sample data.</p>
        </div>
      </div>
    </footer>
  );
}
