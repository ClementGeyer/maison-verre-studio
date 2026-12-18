import styles from "./AtelierCraftBand.module.css";

const STEPS = [
  { number: "01", title: "Maceration", detail: "Six weeks in dark glass" },
  { number: "02", title: "Cold Filtration", detail: "Gravity-filtered at 4°C" },
  { number: "03", title: "Hand Labelling", detail: "Dated and stamped in Le Marais" },
] as const;

export default function AtelierCraftBand() {
  return (
    <section className={styles.band} aria-labelledby="craft-heading">
      <div className={styles.inner}>
        <div className={styles.story}>
          <p className={styles.eyebrow}>The Atelier Craft</p>
          <h2 id="craft-heading" className={styles.title}>
            Compounded to order, <em>never warehoused</em>.
          </h2>
          <p className={styles.lead}>
            Every bottle begins the day it is ordered. Absolutes are weighed by hand on our Marais bench, left to
            marry in the dark, then filtered and finished in small lots of no more than forty bottles.
          </p>
          <ol className={styles.steps}>
            {STEPS.map((step) => (
              <li key={step.number} className={styles.step}>
                <span className={styles.number}>{step.number}</span>
                <span className={styles.stepTitle}>{step.title}</span>
                <span className={styles.stepDetail}>{step.detail}</span>
              </li>
            ))}
          </ol>
        </div>

        <figure className={styles.figure}>
          <DistillationVessel />
          <figcaption className={styles.caption}>
            Plate III — Copper alembic &amp; receiving flask, Le Marais laboratory
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

/** Minimal architectural line drawing of a laboratory distillation set-up. */
function DistillationVessel() {
  const ink = "#57534E";
  const brass = "#8C6239";
  const hair = "#B8AC99";
  return (
    <svg
      viewBox="0 0 400 320"
      className={styles.diagram}
      role="img"
      aria-label="Line diagram of a distillation vessel: boiling flask, condenser and receiving flask"
    >
      {/* Drafting grid */}
      <g stroke="#E8DDD0" strokeWidth="0.6">
        {Array.from({ length: 9 }, (_, i) => (
          <line key={`v${i}`} x1={20 + i * 45} y1="16" x2={20 + i * 45} y2="292" />
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <line key={`h${i}`} x1="20" y1={16 + i * 46} x2="380" y2={16 + i * 46} />
        ))}
      </g>

      {/* Bench */}
      <line x1="20" y1="276" x2="380" y2="276" stroke={ink} strokeWidth="1" />

      <g fill="none" stroke={ink} strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round">
        {/* Burner + stand */}
        <path d="M 72 276 L 72 248 L 132 248 L 132 276" />
        <path d="M 92 248 L 92 236 L 112 236 L 112 248" />
        <path d="M 102 236 q -6 -10 0 -18 q 6 8 0 18" stroke={brass} />
        {/* Boiling flask */}
        <circle cx="102" cy="180" r="38" />
        <path d="M 94 143 L 94 110 L 110 110 L 110 143" />
        <line x1="90" y1="110" x2="114" y2="110" />
        {/* Swan neck to condenser */}
        <path d="M 102 110 L 102 92 Q 102 78 116 80 L 170 92" />
        {/* Condenser jacket */}
        <path d="M 170 82 L 300 112 L 296 128 L 166 98 Z" />
        <line x1="172" y1="90" x2="298" y2="120" stroke={hair} />
        {/* Water in / out */}
        <path d="M 196 92 L 192 70 M 268 120 L 272 146" />
        {/* Outlet */}
        <path d="M 298 120 L 316 124 L 316 168" />
        {/* Receiving flask */}
        <path d="M 306 176 L 306 196 L 282 262 Q 280 270 288 270 L 344 270 Q 352 270 350 262 L 326 196 L 326 176" />
        <line x1="302" y1="176" x2="330" y2="176" />
        {/* Retort stand */}
        <path d="M 240 276 L 240 60 M 216 276 L 264 276" stroke={hair} />
        <path d="M 240 108 L 232 104" stroke={hair} />
      </g>

      {/* Liquids */}
      <path d="M 66 186 A 38 38 0 0 0 138 186 Z" fill="#E8DDD0" stroke="none" />
      <path d="M 290 244 L 342 244 L 350 262 Q 352 270 344 270 L 288 270 Q 280 270 282 262 Z" fill="#E9DFC9" />
      <line x1="290" y1="244" x2="342" y2="244" stroke={brass} strokeWidth="0.8" />
      <circle cx="316" cy="186" r="1.6" fill={brass} />
      <circle cx="316" cy="206" r="1.2" fill={brass} opacity="0.6" />

      {/* Annotations */}
      <g fontSize="9" letterSpacing="1.2" fill="#716B63" style={{ fontFamily: "var(--font-mono), ui-monospace, monospace" }}>
        <text x="28" y="34">FIG. 3</text>
        <text x="46" y="136">A</text>
        <text x="214" y="74">B</text>
        <text x="358" y="232">C</text>
      </g>
      <g stroke={hair} strokeWidth="0.6">
        <line x1="54" y1="133" x2="72" y2="152" />
        <line x1="222" y1="74" x2="236" y2="96" />
        <line x1="356" y1="228" x2="342" y2="222" />
      </g>
    </svg>
  );
}
