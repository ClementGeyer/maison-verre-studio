"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import ApothecaryBottleSvg, { glassTintForFamily } from "@/components/ApothecaryBottleSvg";
import FragranceDrawer from "@/components/FragranceDrawer";
import { useAtelier } from "@/context/AtelierContext";
import { formatEuro, fragranceFamilies, fragrances, type FragranceFamily } from "@/data/fragrances";
import styles from "./CollectionSection.module.css";

type Filter = "All" | FragranceFamily;

const FILTERS: readonly Filter[] = ["All", ...fragranceFamilies];

export default function CollectionSection() {
  const [filter, setFilter] = useState<Filter>("All");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  /** Increments on every open so the drawer's size toggle resets per session. */
  const [openCount, setOpenCount] = useState(0);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const visible = useMemo(
    () => (filter === "All" ? fragrances : fragrances.filter((fragrance) => fragrance.family === filter)),
    [filter],
  );

  const activeFragrance = useMemo(() => fragrances.find((fragrance) => fragrance.id === activeId) ?? null, [activeId]);

  const openDrawer = (id: string, trigger: HTMLElement) => {
    returnFocusRef.current = trigger;
    setActiveId(id);
    setOpenCount((count) => count + 1);
    setIsDrawerOpen(true);
  };

  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false);
    // Return focus to the card that opened the drawer.
    const trigger = returnFocusRef.current;
    if (trigger) window.requestAnimationFrame(() => trigger.focus());
  }, []);

  // After "Add to Atelier Bag", swap the quick-view for the Atelier Bag drawer.
  // Focus moves back to the card first so closing the bag returns there.
  const { openDrawer: openAtelierBag } = useAtelier();
  const handleAdded = useCallback(() => {
    returnFocusRef.current?.focus();
    setIsDrawerOpen(false);
    openAtelierBag();
  }, [openAtelierBag]);

  const announcement =
    filter === "All"
      ? `Showing all ${visible.length} fragrances`
      : `Showing ${visible.length} ${filter.toLowerCase()} ${visible.length === 1 ? "fragrance" : "fragrances"}`;

  return (
    <section id="collection" className={styles.section} aria-labelledby="collection-heading">
      <div className={styles.inner}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>The Collection</p>
            <h2 id="collection-heading" className={styles.title}>
              Six signature editions
            </h2>
          </div>
          <div className={styles.filters} role="group" aria-label="Filter by scent family">
            {FILTERS.map((item) => {
              const pressed = filter === item;
              return (
                <button
                  key={item}
                  type="button"
                  className={`${styles.filter} ${pressed ? styles.filterActive : ""}`}
                  aria-pressed={pressed}
                  onClick={() => setFilter(item)}
                >
                  {item === "All" ? `All (${fragrances.length})` : item}
                </button>
              );
            })}
          </div>
        </header>

        <p className="visually-hidden" aria-live="polite" aria-atomic="true">
          {announcement}
        </p>

        <ul className={styles.grid}>
          {visible.map((fragrance) => (
            <li key={fragrance.id} className={styles.card}>
              <div className={styles.stage}>
                <ApothecaryBottleSvg
                  compact
                  className={styles.bottle}
                  glassTint={glassTintForFamily(fragrance.family)}
                  liquidColor={fragrance.liquidTint}
                  labelTitle={fragrance.name}
                  labelSubtitle={fragrance.catalogNumber}
                />
              </div>
              <div className={styles.body}>
                <p className={styles.cardEyebrow}>
                  <span>{fragrance.catalogNumber}</span>
                  <span aria-hidden="true">·</span>
                  <span>{fragrance.family}</span>
                </p>
                <h3 className={styles.name}>{fragrance.name}</h3>
                <p className={styles.price}>
                  {fragrance.concentration} {fragrance.concentrationPercent}%
                  <span className={styles.priceValue}>from {formatEuro(fragrance.prices[50])}</span>
                </p>
                <dl className={styles.notes}>
                  <div>
                    <dt>Top</dt>
                    <dd>{fragrance.notes.top}</dd>
                  </div>
                  <div>
                    <dt>Heart</dt>
                    <dd>{fragrance.notes.heart}</dd>
                  </div>
                  <div>
                    <dt>Base</dt>
                    <dd>{fragrance.notes.base}</dd>
                  </div>
                </dl>
                <button
                  type="button"
                  className={styles.inspect}
                  aria-haspopup="dialog"
                  aria-label={`Inspect formula — ${fragrance.name}`}
                  onClick={(event) => openDrawer(fragrance.id, event.currentTarget)}
                >
                  Inspect Formula <span aria-hidden="true">→</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <FragranceDrawer
        sessionKey={openCount}
        fragrance={activeFragrance}
        isOpen={isDrawerOpen}
        onClose={closeDrawer}
        onAdded={handleAdded}
      />
    </section>
  );
}
