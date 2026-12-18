import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./PagePlaceholder.module.css";

interface PagePlaceholderProps {
  eyebrow: string;
  title: ReactNode;
  lede: string;
  children?: ReactNode;
  cta?: { label: string; href: string };
}

/** Quiet editorial hero used while each section is being built out. */
export default function PagePlaceholder({ eyebrow, title, lede, children, cta }: PagePlaceholderProps) {
  return (
    <div className={styles.wrap}>
      <div className={styles.frame}>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.lede}>{lede}</p>
        {cta ? (
          <Link href={cta.href} className={styles.cta}>
            {cta.label}
          </Link>
        ) : null}
      </div>
      {children}
    </div>
  );
}
