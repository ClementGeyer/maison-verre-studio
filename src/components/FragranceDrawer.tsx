"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import ApothecaryBottleSvg, { glassTintForFamily } from "@/components/ApothecaryBottleSvg";
import { useAtelier } from "@/context/AtelierContext";
import { formatEuro, type BottleSize, type Fragrance, type Score } from "@/data/fragrances";
import styles from "./FragranceDrawer.module.css";

interface FragranceDrawerProps {
  fragrance: Fragrance | null;
  isOpen: boolean;
  onClose: () => void;
  /** Changes on every open — resets size selection and confirmation state. */
  sessionKey: number;
  /** Called after a bottle is added — the parent hands off to the Atelier Bag drawer. */
  onAdded?: () => void;
}

const SIZES: readonly BottleSize[] = [50, 100];

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function FragranceDrawer({ fragrance, isOpen, onClose, sessionKey, onAdded }: FragranceDrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  // Escape to close, focus the close button on open, and lock page scroll.
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    const frame = window.requestAnimationFrame(() => closeRef.current?.focus());
    const { overflow, paddingRight } = document.body.style;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
    };
  }, [isOpen, onClose]);

  // Keep keyboard focus inside the dialog.
  const trapFocus = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || !panelRef.current) return;
    const nodes = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (nodes.length === 0) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div className={`${styles.root} ${isOpen ? styles.open : ""}`} aria-hidden={!isOpen} inert={!isOpen}>
      <div className={styles.backdrop} onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={trapFocus}
      >
        <div className={styles.topBar}>
          <span className={styles.topLabel}>Formula Quick-View</span>
          <button ref={closeRef} type="button" className={styles.close} onClick={onClose} aria-label="Close formula">
            <span aria-hidden="true" />
          </button>
        </div>
        {fragrance ? <DrawerContent key={`${fragrance.id}-${sessionKey}`} fragrance={fragrance} titleId={titleId} onAdded={onAdded} /> : null}
      </div>
    </div>
  );
}

function DrawerContent({
  fragrance,
  titleId,
  onAdded,
}: {
  fragrance: Fragrance;
  titleId: string;
  onAdded?: () => void;
}) {
  const { addBagItem } = useAtelier();
  const [size, setSize] = useState<BottleSize>(50);
  const [addedSize, setAddedSize] = useState<BottleSize | null>(null);
  const price = fragrance.prices[size];

  const handleAdd = () => {
    addBagItem({
      kind: "signature",
      fragranceId: fragrance.id,
      name: fragrance.name,
      catalogNumber: fragrance.catalogNumber,
      size,
      unitPrice: price,
    });
    setAddedSize(size);
    onAdded?.();
  };

  const pyramid = [
    { tier: "Top Notes", note: fragrance.notes.top, hint: "First 15 minutes" },
    { tier: "Heart Notes", note: fragrance.notes.heart, hint: "Two to four hours" },
    { tier: "Base Notes", note: fragrance.notes.base, hint: "Into the evening" },
  ];

  return (
    <div className={styles.scroll}>
      <div className={styles.stage}>
        <ApothecaryBottleSvg
          className={styles.bottle}
          glassTint={glassTintForFamily(fragrance.family)}
          liquidColor={fragrance.liquidTint}
          size={size === 50 ? "50ml" : "100ml"}
          labelTitle={fragrance.name}
          labelSubtitle={`${fragrance.concentration} · ${fragrance.concentrationPercent}%`}
          batchCode={`${fragrance.catalogNumber.toUpperCase()} · ${size} ML`}
          title={`${fragrance.name}, ${size} ml bottle`}
        />
      </div>

      <div className={styles.content}>
        <p className={styles.eyebrow}>
          {fragrance.catalogNumber} · {fragrance.family}
        </p>
        <h2 id={titleId} className={styles.title}>
          {fragrance.name}
        </h2>
        <p className={styles.description}>{fragrance.description}</p>

        <div className={styles.purchase}>
          <div className={styles.sizes} role="group" aria-label="Bottle size">
            {SIZES.map((option) => (
              <button
                key={option}
                type="button"
                className={`${styles.size} ${size === option ? styles.sizeActive : ""}`}
                aria-pressed={size === option}
                onClick={() => {
                  setSize(option);
                  setAddedSize(null);
                }}
              >
                {option} ml
              </button>
            ))}
          </div>
          <p className={styles.price} aria-live="polite">
            <span className="visually-hidden">Price for {size} ml: </span>
            {formatEuro(price)}
          </p>
        </div>
        <p className={styles.concentration}>
          {fragrance.concentration} · {fragrance.concentrationPercent}% perfume oil
        </p>

        <section className={styles.block} aria-labelledby={`${titleId}-pyramid`}>
          <h3 id={`${titleId}-pyramid`} className={styles.blockTitle}>
            Olfactory Pyramid
          </h3>
          <ol className={styles.pyramid}>
            {pyramid.map((row) => (
              <li key={row.tier} className={styles.tier}>
                <span className={styles.tierLabel}>{row.tier}</span>
                <span className={styles.tierNote}>{row.note}</span>
                <span className={styles.tierHint}>{row.hint}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.block} aria-labelledby={`${titleId}-performance`}>
          <h3 id={`${titleId}-performance`} className={styles.blockTitle}>
            Performance
          </h3>
          <Meter label="Longevity" value={fragrance.longevity} />
          <Meter label="Sillage" value={fragrance.sillage} />
          <p className={styles.origin}>
            <span className={styles.originLabel}>Batch origin</span>
            {fragrance.origin}
          </p>
        </section>

        <div className={styles.actions}>
          <button type="button" className={styles.add} onClick={handleAdd}>
            Add to Atelier Bag
            <span className={styles.addPrice}>{formatEuro(price)}</span>
          </button>
          <Link href={`/create/?family=${fragrance.family.toLowerCase()}`} className={styles.customize}>
            Customize Similar Scent <span aria-hidden="true">→</span>
          </Link>
        </div>
        <p className={styles.status} role="status">
          {addedSize ? `${fragrance.name}, ${addedSize} ml added to your Atelier Bag.` : ""}
        </p>
      </div>
    </div>
  );
}

function Meter({ label, value }: { label: string; value: Score }) {
  return (
    <div className={styles.meter}>
      <span className={styles.meterLabel}>{label}</span>
      <span
        className={styles.meterTrack}
        role="meter"
        aria-label={label}
        aria-valuemin={1}
        aria-valuemax={5}
        aria-valuenow={value}
        aria-valuetext={`${value} out of 5`}
      >
        {[1, 2, 3, 4, 5].map((step) => (
          <span key={step} className={`${styles.meterStep} ${step <= value ? styles.meterStepOn : ""}`} />
        ))}
      </span>
      <span className={styles.meterValue} aria-hidden="true">
        {value}/5
      </span>
    </div>
  );
}
