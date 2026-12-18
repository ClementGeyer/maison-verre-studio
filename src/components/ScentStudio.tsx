"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import ApothecaryBottleSvg from "@/components/ApothecaryBottleSvg";
import { useAtelier, type CustomFormula } from "@/context/AtelierContext";
import { formatEuro, fragranceFamilies, type BottleSize, type FragranceFamily } from "@/data/fragrances";
import { getNotesByTier, noteTiers, type Note, type NoteTier } from "@/data/notes";
import {
  GLASS_OPTIONS,
  LABEL_DATES,
  LABEL_LINE1_MAX,
  LABEL_LINE2_MAX,
  MAX_NOTES_PER_TIER,
  SIZE_OPTIONS,
  STUDIO_FAMILIES,
  TIER_COPY,
  computeBalance,
  computeBatchCode,
  computeFormulaId,
  computeLiquidColor,
  computePrice,
  computeStepStatus,
  createInitialConfig,
  getGlassOption,
  getSizeOption,
  getStudioFamily,
  missingRequirements,
  noteCount,
  selectedNotes,
  suggestedNotes,
  tierIsValid,
  type GlassFinish,
  type StudioConfig,
} from "@/data/studio";
import styles from "./ScentStudio.module.css";

const STEPS = [
  { key: "family", number: "01", label: "Family", title: "Choose a scent family" },
  { key: "notes", number: "02", label: "Notes", title: "Compose the pyramid" },
  { key: "flacon", number: "03", label: "Flacon", title: "Flacon & glass" },
  { key: "label", number: "04", label: "Label", title: "Engrave your label" },
] as const;

type StepIndex = 0 | 1 | 2 | 3;

const ALL_NOTES: Record<NoteTier, Note[]> = {
  Top: getNotesByTier("Top"),
  Heart: getNotesByTier("Heart"),
  Base: getNotesByTier("Base"),
};

function surchargeLabel(amount: number): string {
  return amount > 0 ? `+${formatEuro(amount)}` : "Included";
}

interface ScentStudioProps {
  /** Family pre-selected from `?family=` — `null` starts with nothing chosen. */
  initialFamily: FragranceFamily | null;
}

/**
 * The bespoke "Create your scent" atelier: a four-step configurator with a
 * live apothecary bottle, olfactory balance meter, running price and a
 * printable formula card.
 */
export default function ScentStudio({ initialFamily }: ScentStudioProps) {
  const { addBagItem, saveFormula, openDrawer } = useAtelier();
  const uid = useId();
  const [config, setConfig] = useState<StudioConfig>(() => createInitialConfig(initialFamily));
  const [step, setStep] = useState<StepIndex>(0);
  const [notesTouched, setNotesTouched] = useState(false);
  const [nameTouched, setNameTouched] = useState(false);
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const [attempted, setAttempted] = useState(false);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const shouldFocusHeading = useRef(false);

  const price = useMemo(() => computePrice(config), [config]);
  const balance = useMemo(() => computeBalance(config), [config]);
  const liquid = useMemo(() => computeLiquidColor(config), [config]);
  const batchCode = useMemo(() => computeBatchCode(config), [config]);
  const status = computeStepStatus(config);
  const missing = missingRequirements(config);
  const isComplete = missing.length === 0;
  const sizeOption = getSizeOption(config.size);
  const glassOption = getGlassOption(config.glass);
  const notesTotal = noteCount(config.notes);
  const labelTitle = config.line1.trim() || "Votre Parfum";
  const labelSubtitle = config.line2.trim() || undefined;

  // Move focus to the new step's heading after user-initiated navigation.
  useEffect(() => {
    if (!shouldFocusHeading.current) return;
    shouldFocusHeading.current = false;
    headingRef.current?.focus();
  }, [step]);

  // Auto-dismiss the toast.
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const goTo = (next: number) => {
    const clamped = Math.min(3, Math.max(0, next)) as StepIndex;
    if (clamped === step) return;
    shouldFocusHeading.current = true;
    setStep(clamped);
  };

  const notify = (message: string) => setToast({ id: Date.now(), message });

  /* ── Config updaters ─────────────────────────────────── */

  const chooseFamily = (family: FragranceFamily) => {
    setConfig((current) => ({
      ...current,
      family,
      notes: notesTouched ? current.notes : suggestedNotes(family),
      line1: nameTouched ? current.line1 : getStudioFamily(family).defaultName,
    }));
  };

  const toggleNote = (tier: NoteTier, id: string) => {
    setNotesTouched(true);
    setConfig((current) => {
      const chosen = current.notes[tier];
      const next = chosen.includes(id)
        ? chosen.filter((noteId) => noteId !== id)
        : chosen.length < MAX_NOTES_PER_TIER
          ? [...chosen, id]
          : chosen;
      return { ...current, notes: { ...current.notes, [tier]: next } };
    });
  };

  const update = <K extends keyof StudioConfig>(key: K, value: StudioConfig[K]) =>
    setConfig((current) => ({ ...current, [key]: value }));

  /* ── Completion actions ──────────────────────────────── */

  const buildFormula = (): CustomFormula | null => {
    if (!isComplete || !config.family) return null;
    return {
      id: computeFormulaId(config),
      name: config.line1.trim(),
      dedication: config.line2.trim(),
      family: config.family,
      topNoteIds: [...config.notes.Top],
      heartNoteIds: [...config.notes.Heart],
      baseNoteIds: [...config.notes.Base],
      concentration: sizeOption.concentration,
      size: config.size,
      glass: config.glass,
      labelDate: config.labelDate,
      batchCode,
      price: price.total,
      createdAt: new Date().toISOString(),
    };
  };

  const handleAddToBag = () => {
    const formula = buildFormula();
    if (!formula) {
      setAttempted(true);
      return;
    }
    addBagItem({ kind: "custom", formula, size: formula.size, unitPrice: formula.price });
    notify(`“${formula.name}” · ${sizeOption.label} added to your Atelier Bag.`);
    openDrawer();
  };

  const handleSave = () => {
    const formula = buildFormula();
    if (!formula) {
      setAttempted(true);
      return;
    }
    saveFormula(formula);
    notify(`Formula “${formula.name}” saved to your atelier.`);
  };

  const handlePrint = () => {
    if (!isComplete) {
      setAttempted(true);
      return;
    }
    window.print();
  };

  /* ── Render ──────────────────────────────────────────── */

  const current = STEPS[step];
  const headingId = `${uid}-step-heading`;

  const bottle = (className: string, decorative = false) => (
    <ApothecaryBottleSvg
      className={className}
      glassTint={config.glass}
      liquidColor={liquid}
      size={config.size === 50 ? "50ml" : "100ml"}
      labelTitle={labelTitle}
      labelSubtitle={labelSubtitle}
      labelDate={config.labelDate}
      batchCode={batchCode}
      title={
        decorative
          ? undefined
          : `${labelTitle}${labelSubtitle ? `, ${labelSubtitle}` : ""} — ${sizeOption.label} ${glassOption.name} flacon, ${batchCode}`
      }
    />
  );

  return (
    <div className={styles.page} data-print-formula="">
      <div className={styles.screen}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>Bespoke Atelier · Le Marais</p>
          <h1 className={styles.title}>
            Create your <em>scent</em>.
          </h1>
          <p className={styles.lede}>
            Compose a formula from our organ of raw materials, choose its flacon and engrave its cotton label — the
            bottle on the left is drawn live as you go.
          </p>
        </header>

        <div className={styles.layout}>
          {/* ── Left: live bottle & formula preview stage ── */}
          <aside className={styles.stageColumn} aria-label="Live formula preview">
            <div className={styles.stage}>
              <figure className={styles.figure}>
                {bottle(styles.bottle)}
                <figcaption className={styles.caption}>
                  <span>{batchCode}</span>
                  <span>
                    {sizeOption.label} · {glassOption.name}
                  </span>
                </figcaption>
              </figure>

              <BalanceBar balance={balance} />

              <div className={styles.priceStrip} aria-live="polite" aria-atomic="true">
                <dl className={styles.specs}>
                  <div>
                    <dt>Size</dt>
                    <dd>{sizeOption.label}</dd>
                  </div>
                  <div>
                    <dt>Glass</dt>
                    <dd>{glassOption.name}</dd>
                  </div>
                  <div>
                    <dt>Notes</dt>
                    <dd>{notesTotal}</dd>
                  </div>
                </dl>
                <p className={styles.total}>
                  <span className={styles.totalLabel}>Total</span>
                  <span className={styles.totalValue}>{formatEuro(price.total)}</span>
                </p>
              </div>
            </div>
          </aside>

          {/* ── Right: guided four-step flow ── */}
          <div className={styles.flow}>
            <nav aria-label="Atelier steps">
              <ol className={styles.steps}>
                {STEPS.map((item, index) => {
                  const done = status[item.key];
                  const active = index === step;
                  return (
                    <li key={item.key}>
                      <button
                        type="button"
                        className={`${styles.stepButton} ${active ? styles.stepActive : ""}`}
                        aria-current={active ? "step" : undefined}
                        onClick={() => goTo(index)}
                      >
                        <span className={styles.stepNumber}>{item.number}</span>
                        <span className={styles.stepLabel}>{item.label}</span>
                        {done && index !== 2 ? (
                          <span className={styles.stepDone}>
                            <span aria-hidden="true">✓</span>
                            <span className="visually-hidden">(complete)</span>
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>

            <section className={styles.panel} aria-labelledby={headingId}>
              <p className={styles.panelEyebrow}>
                Step {current.number} of 04
              </p>
              <h2 id={headingId} ref={headingRef} tabIndex={-1} className={styles.panelTitle}>
                {current.title}
              </h2>

              {step === 0 ? (
                <FamilyStep value={config.family} onChange={chooseFamily} name={`${uid}-family`} />
              ) : null}
              {step === 1 ? <NotesStep config={config} onToggle={toggleNote} /> : null}
              {step === 2 ? (
                <FlaconStep
                  size={config.size}
                  glass={config.glass}
                  name={uid}
                  onSize={(size) => update("size", size)}
                  onGlass={(glass) => update("glass", glass)}
                />
              ) : null}
              {step === 3 ? (
                <LabelStep
                  uid={uid}
                  config={config}
                  onLine1={(value) => {
                    setNameTouched(true);
                    update("line1", value);
                  }}
                  onLine2={(value) => update("line2", value)}
                  onDate={(value) => update("labelDate", value)}
                />
              ) : null}

              <div className={styles.pager}>
                <button
                  type="button"
                  className={styles.secondary}
                  onClick={() => goTo(step - 1)}
                  disabled={step === 0}
                >
                  <span aria-hidden="true">←</span> Back
                </button>
                {step < 3 ? (
                  <button type="button" className={styles.primary} onClick={() => goTo(step + 1)}>
                    Next: {STEPS[step + 1].label} <span aria-hidden="true">→</span>
                  </button>
                ) : null}
              </div>
            </section>

            {step === 3 ? (
              <section className={styles.summary} aria-labelledby={`${uid}-summary`}>
                <p className={styles.panelEyebrow}>Bespoke Formula Card</p>
                <h2 id={`${uid}-summary`} className={styles.summaryTitle}>
                  {labelTitle}
                </h2>
                {labelSubtitle ? <p className={styles.summaryDedication}>{labelSubtitle}</p> : null}
                <FormulaDetails config={config} batchCode={batchCode} />
                <PriceTable config={config} />

                {attempted && !isComplete ? (
                  <p className={styles.error} role="alert">
                    To finish your formula, please {missing.join(", ")}.
                  </p>
                ) : null}

                <div className={styles.actions}>
                  <button type="button" className={styles.primary} onClick={handleAddToBag}>
                    Add Bespoke Flacon to Bag
                    <span className={styles.actionPrice}>{formatEuro(price.total)}</span>
                  </button>
                  <button type="button" className={styles.secondary} onClick={handleSave}>
                    Save Formula
                  </button>
                  <button type="button" className={styles.secondary} onClick={handlePrint}>
                    Print Formula Card
                  </button>
                </div>
              </section>
            ) : null}
          </div>
        </div>
      </div>

      {/* ── Print-only editorial formula card ── */}
      <PrintCard config={config} batchCode={batchCode} bottle={bottle(styles.printBottle, true)} />

      <div className={styles.toastRegion} role="status" aria-live="polite">
        {toast ? (
          <p key={toast.id} className={styles.toast}>
            {toast.message}
          </p>
        ) : null}
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────
 * Stage pieces
 * ────────────────────────────────────────────────────────── */

function BalanceBar({ balance }: { balance: Record<FragranceFamily, number> }) {
  const empty = fragranceFamilies.every((family) => balance[family] === 0);
  return (
    <div className={styles.balance}>
      <p className={styles.blockTitle}>Olfactory Balance</p>
      <div className={styles.meter} aria-hidden="true">
        {fragranceFamilies.map((family) => (
          <span
            key={family}
            className={styles.meterSegment}
            style={{ flexGrow: empty ? 1 : balance[family], background: empty ? undefined : getStudioFamily(family).swatch }}
          />
        ))}
      </div>
      <dl className={styles.legend}>
        {fragranceFamilies.map((family) => (
          <div key={family} className={styles.legendItem}>
            <dt>
              <span
                className={styles.legendSwatch}
                style={{ background: getStudioFamily(family).swatch }}
                aria-hidden="true"
              />
              {family}
            </dt>
            <dd>{empty ? "—" : `${balance[family]}%`}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────
 * Steps
 * ────────────────────────────────────────────────────────── */

function FamilyStep({
  value,
  onChange,
  name,
}: {
  value: FragranceFamily | null;
  onChange: (family: FragranceFamily) => void;
  name: string;
}) {
  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.legendText}>
        The family sets the character of your formula and a suggested pyramid you can refine next.
      </legend>
      <div className={styles.familyGrid}>
        {STUDIO_FAMILIES.map((entry) => {
          const checked = value === entry.family;
          return (
            <label key={entry.family} className={`${styles.card} ${checked ? styles.cardChecked : ""}`}>
              <input
                type="radio"
                name={name}
                value={entry.slug}
                checked={checked}
                onChange={() => onChange(entry.family)}
                className={styles.control}
              />
              <span className={styles.cardHead}>
                <span className={styles.cardTitle}>{entry.family}</span>
                <span className={styles.swatch} style={{ background: entry.liquid }} aria-hidden="true" />
              </span>
              <span className={styles.cardEpithet}>{entry.epithet}</span>
              <span className={styles.cardText}>{entry.mood}</span>
              <span className={styles.materials}>{entry.materials.join(" · ")}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function NotesStep({ config, onToggle }: { config: StudioConfig; onToggle: (tier: NoteTier, id: string) => void }) {
  return (
    <div className={styles.tiers}>
      {noteTiers.map((tier) => {
        const chosen = config.notes[tier];
        const full = chosen.length >= MAX_NOTES_PER_TIER;
        const valid = tierIsValid(config.notes, tier);
        return (
          <fieldset key={tier} className={styles.fieldset}>
            <legend className={styles.tierLegend}>
              <span className={styles.tierName}>{TIER_COPY[tier].label}</span>
              <span className={styles.tierHint}>
                {TIER_COPY[tier].hint} — choose 1–2
              </span>
              <span className={`${styles.tierCount} ${valid ? "" : styles.tierCountInvalid}`}>
                {chosen.length} / {MAX_NOTES_PER_TIER}
              </span>
            </legend>
            <div className={styles.noteGrid}>
              {ALL_NOTES[tier].map((note) => {
                const checked = chosen.includes(note.id);
                const disabled = !checked && full;
                return (
                  <label
                    key={note.id}
                    className={`${styles.card} ${styles.noteCard} ${checked ? styles.cardChecked : ""} ${
                      disabled ? styles.cardDisabled : ""
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => onToggle(tier, note.id)}
                      className={styles.control}
                    />
                    <span className={styles.cardHead}>
                      <span className={styles.noteName}>{note.name}</span>
                      <span className={`${styles.badge} ${note.priceModifier > 0 ? styles.badgeCost : ""}`}>
                        {surchargeLabel(note.priceModifier)}
                      </span>
                    </span>
                    <span className={styles.noteOrigin}>{note.origin}</span>
                    <span className={styles.cardText}>{note.descriptor}</span>
                    {note.isRare ? <span className={styles.rare}>Rare absolute</span> : null}
                  </label>
                );
              })}
            </div>
            {!valid ? <p className={styles.fieldHint}>Select at least one {tier.toLowerCase()} note.</p> : null}
          </fieldset>
        );
      })}
    </div>
  );
}

function FlaconStep({
  size,
  glass,
  name,
  onSize,
  onGlass,
}: {
  size: BottleSize;
  glass: GlassFinish;
  name: string;
  onSize: (size: BottleSize) => void;
  onGlass: (glass: GlassFinish) => void;
}) {
  return (
    <div className={styles.tiers}>
      <fieldset className={styles.fieldset}>
        <legend className={styles.tierLegend}>
          <span className={styles.tierName}>Volume</span>
          <span className={styles.tierHint}>Eau de Parfum, 18% perfume oil</span>
        </legend>
        <div className={styles.optionGrid2}>
          {SIZE_OPTIONS.map((option) => {
            const checked = size === option.size;
            return (
              <label key={option.size} className={`${styles.card} ${checked ? styles.cardChecked : ""}`}>
                <input
                  type="radio"
                  name={`${name}-size`}
                  checked={checked}
                  onChange={() => onSize(option.size)}
                  className={styles.control}
                />
                <span className={styles.cardHead}>
                  <span className={styles.cardTitle}>{option.label}</span>
                  <span className={styles.optionPrice}>{formatEuro(option.price)}</span>
                </span>
                <span className={styles.cardText}>{option.concentration} · base price</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className={styles.fieldset}>
        <legend className={styles.tierLegend}>
          <span className={styles.tierName}>Glass finish</span>
          <span className={styles.tierHint}>Hand-finished apothecary flacon</span>
        </legend>
        <div className={styles.optionGrid3}>
          {GLASS_OPTIONS.map((option) => {
            const checked = glass === option.id;
            return (
              <label key={option.id} className={`${styles.card} ${checked ? styles.cardChecked : ""}`}>
                <input
                  type="radio"
                  name={`${name}-glass`}
                  checked={checked}
                  onChange={() => onGlass(option.id)}
                  className={styles.control}
                />
                <span className={styles.cardHead}>
                  <span className={styles.glassSwatch} data-glass={option.id} aria-hidden="true" />
                  <span className={`${styles.badge} ${option.surcharge > 0 ? styles.badgeCost : ""}`}>
                    {surchargeLabel(option.surcharge)}
                  </span>
                </span>
                <span className={styles.noteName}>{option.name}</span>
                <span className={styles.cardText}>{option.description}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}

function LabelStep({
  uid,
  config,
  onLine1,
  onLine2,
  onDate,
}: {
  uid: string;
  config: StudioConfig;
  onLine1: (value: string) => void;
  onLine2: (value: string) => void;
  onDate: (value: string) => void;
}) {
  const line1Id = `${uid}-line1`;
  const line2Id = `${uid}-line2`;
  const line1Invalid = config.line1.trim().length === 0;
  return (
    <div className={styles.tiers}>
      <div className={styles.field}>
        <label htmlFor={line1Id} className={styles.fieldLabel}>
          Line 1 — Fragrance name
          <span className={styles.counter} aria-hidden="true">
            {config.line1.length} / {LABEL_LINE1_MAX}
          </span>
        </label>
        <input
          id={line1Id}
          type="text"
          className={styles.input}
          value={config.line1}
          maxLength={LABEL_LINE1_MAX}
          placeholder="Cèdre d'Hiver"
          autoComplete="off"
          aria-invalid={line1Invalid}
          aria-describedby={`${line1Id}-hint`}
          onChange={(event) => onLine1(event.target.value)}
        />
        <p id={`${line1Id}-hint`} className={styles.fieldHint}>
          {line1Invalid ? "Your flacon needs a name." : `Up to ${LABEL_LINE1_MAX} characters, set in Cormorant capitals.`}
        </p>
      </div>

      <div className={styles.field}>
        <label htmlFor={line2Id} className={styles.fieldLabel}>
          Line 2 — Initials or dedication <span className={styles.optional}>(optional)</span>
          <span className={styles.counter} aria-hidden="true">
            {config.line2.length} / {LABEL_LINE2_MAX}
          </span>
        </label>
        <input
          id={line2Id}
          type="text"
          className={styles.input}
          value={config.line2}
          maxLength={LABEL_LINE2_MAX}
          placeholder="Pour C.G. — Paris"
          autoComplete="off"
          aria-describedby={`${line2Id}-hint`}
          onChange={(event) => onLine2(event.target.value)}
        />
        <p id={`${line2Id}-hint`} className={styles.fieldHint}>
          Up to {LABEL_LINE2_MAX} characters, typeset in mono beneath the name.
        </p>
      </div>

      <fieldset className={styles.fieldset}>
        <legend className={styles.tierLegend}>
          <span className={styles.tierName}>Compounding date</span>
          <span className={styles.tierHint}>Printed on the label above your batch number</span>
        </legend>
        <div className={styles.chips}>
          {LABEL_DATES.map((date) => {
            const checked = config.labelDate === date;
            return (
              <label key={date} className={`${styles.chip} ${checked ? styles.chipChecked : ""}`}>
                <input
                  type="radio"
                  name={`${uid}-date`}
                  checked={checked}
                  onChange={() => onDate(date)}
                  className={styles.control}
                />
                {date}
              </label>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────
 * Summary pieces (shared by the on-screen and printed card)
 * ────────────────────────────────────────────────────────── */

function FormulaDetails({ config, batchCode }: { config: StudioConfig; batchCode: string }) {
  const size = getSizeOption(config.size);
  const glass = getGlassOption(config.glass);
  const rows: { label: string; value: ReactNode }[] = [
    { label: "Family", value: config.family ?? "—" },
    ...noteTiers.map((tier) => {
      const chosen = selectedNotes(config.notes, tier);
      return {
        label: TIER_COPY[tier].label,
        value: chosen.length ? (
          <ul className={styles.detailNotes}>
            {chosen.map((note) => (
              <li key={note.id}>
                {note.name} <span className={styles.detailOrigin}>— {note.origin}</span>
              </li>
            ))}
          </ul>
        ) : (
          "—"
        ),
      };
    }),
    { label: "Flacon", value: `${size.label} ${size.concentration} · ${glass.name}` },
    { label: "Label", value: [config.line1.trim() || "—", config.line2.trim()].filter(Boolean).join(" / ") },
    { label: "Compounded", value: config.labelDate },
    { label: "Batch", value: batchCode },
  ];
  return (
    <dl className={styles.details}>
      {rows.map((row) => (
        <div key={row.label} className={styles.detailRow}>
          <dt>{row.label}</dt>
          <dd>{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function PriceTable({ config }: { config: StudioConfig }) {
  const price = computePrice(config);
  const size = getSizeOption(config.size);
  const glass = getGlassOption(config.glass);
  const surcharged = selectedNotes(config.notes).filter((note) => note.priceModifier > 0);
  return (
    <dl className={styles.priceTable}>
      <div>
        <dt>
          {size.label} {size.concentration}
        </dt>
        <dd>{formatEuro(price.base)}</dd>
      </div>
      <div>
        <dt>{glass.name}</dt>
        <dd>{surchargeLabel(price.glass)}</dd>
      </div>
      {surcharged.map((note) => (
        <div key={note.id}>
          <dt>{note.name}</dt>
          <dd>+{formatEuro(note.priceModifier)}</dd>
        </div>
      ))}
      <div className={styles.priceTotal}>
        <dt>Total</dt>
        <dd>{formatEuro(price.total)}</dd>
      </div>
    </dl>
  );
}

function PrintCard({ config, batchCode, bottle }: { config: StudioConfig; batchCode: string; bottle: ReactNode }) {
  const title = config.line1.trim() || "Votre Parfum";
  return (
    <article className={styles.printCard} aria-hidden="true">
      <header className={styles.printHeader}>
        <span>Maison Verre</span>
        <span>Bespoke Formula Card</span>
        <span>{batchCode}</span>
      </header>
      <div className={styles.printBody}>
        <div className={styles.printStage}>{bottle}</div>
        <div>
          <p className={styles.panelEyebrow}>Composed for you · Le Marais, Paris</p>
          <h2 className={styles.printTitle}>{title}</h2>
          {config.line2.trim() ? <p className={styles.summaryDedication}>{config.line2.trim()}</p> : null}
          <FormulaDetails config={config} batchCode={batchCode} />
          <PriceTable config={config} />
        </div>
      </div>
      <footer className={styles.printFooter}>
        <span>Maison Verre · Atelier de parfum · Le Marais, Paris</span>
        <span>Formula {batchCode.replace("LOT ", "")}</span>
      </footer>
    </article>
  );
}
