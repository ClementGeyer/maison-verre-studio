import type { Metadata } from "next";
import Link from "next/link";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className={styles.wrap}>
      <div className={styles.frame}>
        <p className={styles.code}>Error · 404</p>
        <h1 className={styles.title}>
          This page has <em>evaporated</em>.
        </h1>
        <p className={styles.lede}>
          Like a top note on a blotter, whatever was here has quietly faded. Return to the collection, or
          compose something new in the atelier.
        </p>
        <div className={styles.actions}>
          <Link href="/" className={styles.primary}>
            Return home
          </Link>
          <Link href="/create/" className={styles.secondary}>
            Create a Scent
          </Link>
        </div>
      </div>
    </div>
  );
}
