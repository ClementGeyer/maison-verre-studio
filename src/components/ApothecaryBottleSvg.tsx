import { useId, type CSSProperties } from "react";
import type { FragranceFamily } from "@/data/fragrances";

export type GlassTint = "clear" | "amber" | "smoked";
export type BottleSizeLabel = "50ml" | "100ml";

export interface ApothecaryBottleSvgProps {
  glassTint?: GlassTint;
  /** Hex colour of the liquid inside the bottle. */
  liquidColor: string;
  size?: BottleSizeLabel;
  labelTitle: string;
  labelSubtitle?: string;
  batchCode?: string;
  /** Reduced detail for small renders (collection cards). */
  compact?: boolean;
  /** Warm architectural arch backdrop. Defaults to `!compact`. */
  showArch?: boolean;
  /** Accessible description. When omitted the illustration is decorative. */
  title?: string;
  className?: string;
  style?: CSSProperties;
}

const VIEW_W = 240;
const VIEW_H = 300;
const CX = VIEW_W / 2;
const BASE_Y = 262;

const GLASS: Record<GlassTint, { fill: string; fillOpacity: number; stroke: string; base: string }> = {
  clear: { fill: "#F4EFE6", fillOpacity: 0.55, stroke: "#9C9080", base: "#E4DCCD" },
  amber: { fill: "#C17F3E", fillOpacity: 0.28, stroke: "#8C6239", base: "#B9773F" },
  smoked: { fill: "#5E5750", fillOpacity: 0.22, stroke: "#57534E", base: "#7A726A" },
};

const GEOMETRY: Record<BottleSizeLabel, { w: number; h: number; shoulder: number; cap: number }> = {
  "50ml": { w: 92, h: 116, shoulder: 16, cap: 34 },
  "100ml": { w: 112, h: 146, shoulder: 20, cap: 40 },
};

const SERIF: CSSProperties = { fontFamily: "var(--font-serif), 'Cormorant Garamond', Georgia, serif" };
const MONO: CSSProperties = { fontFamily: "var(--font-mono), ui-monospace, monospace" };

/** Default glass treatment for each scent family — keeps the collection visually varied. */
export function glassTintForFamily(family: FragranceFamily): GlassTint {
  if (family === "Amber") return "amber";
  if (family === "Woody") return "smoked";
  return "clear";
}

/** Shrinks the label title so long names never overflow the label. */
function fitFontSize(text: string, maxWidth: number, base: number): number {
  // Cormorant caps average roughly 0.62em per glyph once tracked.
  const estimated = text.length * base * 0.62;
  return estimated > maxWidth ? Math.max(6, (maxWidth / (text.length * 0.62)) * 0.98) : base;
}

/**
 * Bespoke editorial apothecary bottle — 100% inline SVG, no external assets.
 * Renders a ribbed bakelite cap, tinted glass with refraction highlights,
 * a liquid meniscus, a cotton-paper batch label and a botanical sprig.
 */
export default function ApothecaryBottleSvg({
  glassTint = "clear",
  liquidColor,
  size = "50ml",
  labelTitle,
  labelSubtitle,
  batchCode,
  compact = false,
  showArch,
  title,
  className,
  style,
}: ApothecaryBottleSvgProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const ids = {
    body: `mv-body-${uid}`,
    liquid: `mv-liquid-${uid}`,
    glass: `mv-glass-${uid}`,
    arch: `mv-arch-${uid}`,
    title: `mv-title-${uid}`,
  };

  const arch = showArch ?? !compact;
  const glass = GLASS[glassTint];
  const g = GEOMETRY[size];

  const left = CX - g.w / 2;
  const right = CX + g.w / 2;
  const top = BASE_Y - g.h;
  const r = 7; // bottom corner radius
  const sh = g.shoulder;

  const bodyPath = [
    `M ${left} ${BASE_Y - r}`,
    `L ${left} ${top + sh}`,
    `Q ${left} ${top} ${left + sh} ${top}`,
    `L ${right - sh} ${top}`,
    `Q ${right} ${top} ${right} ${top + sh}`,
    `L ${right} ${BASE_Y - r}`,
    `Q ${right} ${BASE_Y} ${right - r} ${BASE_Y}`,
    `L ${left + r} ${BASE_Y}`,
    `Q ${left} ${BASE_Y} ${left} ${BASE_Y - r}`,
    "Z",
  ].join(" ");

  const neckW = 30;
  const neckH = 13;
  const collarH = 5;
  const capW = 46;
  const capY = top - neckH - collarH - g.cap + 1;
  const ribCount = 10;
  const ribGap = (capW - 8) / (ribCount - 1);

  const liquidY = top + g.h * 0.2;

  const labelW = g.w * 0.74;
  const labelH = g.h * 0.44;
  const labelX = CX - labelW / 2;
  const labelY = top + g.h * 0.36;
  const titleText = labelTitle.toUpperCase();
  const titleSize = fitFontSize(titleText, labelW - 10, compact ? 11 : 10.5);

  const a11y = title
    ? { role: "img" as const, "aria-labelledby": ids.title }
    : { "aria-hidden": true as const, focusable: "false" as const };

  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
      {...a11y}
    >
      {title ? <title id={ids.title}>{title}</title> : null}
      <defs>
        <clipPath id={ids.body}>
          <path d={bodyPath} />
        </clipPath>
        <linearGradient id={ids.liquid} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={liquidColor} stopOpacity="0.78" />
          <stop offset="0.45" stopColor={liquidColor} stopOpacity="0.95" />
          <stop offset="1" stopColor={liquidColor} stopOpacity="0.7" />
        </linearGradient>
        <linearGradient id={ids.glass} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.0" />
          <stop offset="0.12" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="0.22" stopColor="#FFFFFF" stopOpacity="0.0" />
          <stop offset="0.86" stopColor="#FFFFFF" stopOpacity="0.0" />
          <stop offset="0.92" stopColor="#FFFFFF" stopOpacity="0.28" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.0" />
        </linearGradient>
        {arch ? (
          <linearGradient id={ids.arch} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#EDE7DC" />
            <stop offset="1" stopColor="#E4DCCD" />
          </linearGradient>
        ) : null}
      </defs>

      {/* Architectural arch backdrop + plinth */}
      {arch ? (
        <g>
          <path d={`M 42 ${BASE_Y} L 42 104 A 78 78 0 0 1 198 104 L 198 ${BASE_Y} Z`} fill={`url(#${ids.arch})`} />
          <path
            d={`M 52 ${BASE_Y} L 52 106 A 68 68 0 0 1 188 106 L 188 ${BASE_Y}`}
            fill="none"
            stroke="#DDD5C7"
            strokeWidth="0.75"
          />
          <rect x="22" y={BASE_Y} width="196" height="14" fill="#E8DDD0" />
          <line x1="22" y1={BASE_Y + 0.5} x2="218" y2={BASE_Y + 0.5} stroke="#B8AC99" strokeWidth="0.75" />
          <line x1="22" y1={BASE_Y + 14} x2="218" y2={BASE_Y + 14} stroke="#DDD5C7" strokeWidth="0.75" />
        </g>
      ) : (
        <line x1="30" y1={BASE_Y + 0.5} x2="210" y2={BASE_Y + 0.5} stroke="#DDD5C7" strokeWidth="0.75" />
      )}

      {/* Contact shadow */}
      <ellipse cx={CX} cy={BASE_Y + 1} rx={g.w / 2 + 10} ry="3.5" fill="#1C1917" opacity="0.09" />

      {/* Botanical sprig */}
      <g fill="none" stroke="#8C6239" strokeWidth="0.9" strokeLinecap="round" opacity={compact ? 0.7 : 0.85}>
        <path d={`M ${left - 18} ${BASE_Y} C ${left - 20} ${BASE_Y - 40}, ${left - 14} ${BASE_Y - 78}, ${left - 2} ${BASE_Y - 104}`} />
        {[
          { y: 22, side: -1 },
          { y: 40, side: 1 },
          { y: 58, side: -1 },
          { y: 76, side: 1 },
          { y: 92, side: -1 },
        ].map(({ y, side }) => {
          // Follow the stem (approximated as a line from its root to its tip).
          const sx = left - 19 + (y / 104) * 16;
          const sy = BASE_Y - y;
          return (
            <path
              key={y}
              d={`M ${sx} ${sy} q ${side * 6} -2 ${side * 11} -9 q ${side * -7} 1 ${side * -11} 9`}
              fill="#E8DDD0"
              fillOpacity="0.6"
            />
          );
        })}
      </g>

      {/* Cap: ribbed bakelite */}
      <g>
        <rect x={CX - capW / 2} y={capY} width={capW} height={g.cap} rx="3" fill="#2A2420" />
        {Array.from({ length: ribCount }, (_, i) => {
          const x = CX - capW / 2 + 4 + i * ribGap;
          return <line key={i} x1={x} y1={capY + 3} x2={x} y2={capY + g.cap - 3} stroke="#453C35" strokeWidth="1.1" />;
        })}
        <rect x={CX - capW / 2 + 3} y={capY + 2} width="4" height={g.cap - 4} rx="2" fill="#FFFFFF" opacity="0.1" />
        <line x1={CX - capW / 2 + 2} y1={capY + 1.5} x2={CX + capW / 2 - 2} y2={capY + 1.5} stroke="#5A4F46" strokeWidth="0.8" />
      </g>

      {/* Collar + neck */}
      <rect
        x={CX - capW / 2 + 3}
        y={top - neckH - collarH + 1}
        width={capW - 6}
        height={collarH}
        rx="1.5"
        fill="#1C1917"
      />
      <rect
        x={CX - neckW / 2}
        y={top - neckH}
        width={neckW}
        height={neckH + 1}
        fill={glass.fill}
        fillOpacity={glass.fillOpacity + 0.1}
        stroke={glass.stroke}
        strokeWidth="0.8"
      />

      {/* Glass body */}
      <path d={bodyPath} fill={glass.fill} fillOpacity={glass.fillOpacity} />

      {/* Liquid + meniscus */}
      <g clipPath={`url(#${ids.body})`}>
        <rect x={left} y={liquidY} width={g.w} height={BASE_Y - liquidY} fill={`url(#${ids.liquid})`} />
        <ellipse cx={CX} cy={liquidY} rx={g.w / 2} ry="3.2" fill="#FFFFFF" opacity="0.35" />
        <ellipse cx={CX} cy={liquidY + 0.6} rx={g.w / 2} ry="3.2" fill="none" stroke={liquidColor} strokeWidth="0.8" />
        {/* Thick glass punt */}
        <rect x={left} y={BASE_Y - 9} width={g.w} height="9" fill={glass.base} opacity="0.55" />
        <line x1={left + 6} y1={BASE_Y - 9} x2={right - 6} y2={BASE_Y - 9} stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="0.75" />
        {/* Refraction sheen */}
        <rect x={left} y={top} width={g.w} height={g.h} fill={`url(#${ids.glass})`} />
      </g>

      {/* Highlights */}
      <rect x={left + 6} y={top + sh + 2} width="4.5" height={g.h - sh - 22} rx="2.25" fill="#FFFFFF" opacity="0.6" />
      <rect x={right - 10} y={top + sh + 10} width="1.6" height={g.h * 0.3} rx="0.8" fill="#FFFFFF" opacity="0.45" />

      {/* Outline */}
      <path d={bodyPath} fill="none" stroke={glass.stroke} strokeWidth="1" />

      {/* Cotton-paper label */}
      <g>
        <rect x={labelX} y={labelY} width={labelW} height={labelH} fill="#FBF7EF" stroke="#B8AC99" strokeWidth="0.6" />
        <rect
          x={labelX + 2.5}
          y={labelY + 2.5}
          width={labelW - 5}
          height={labelH - 5}
          fill="none"
          stroke="#DDD5C7"
          strokeWidth="0.5"
        />
        <text
          x={CX}
          y={labelY + labelH * 0.2}
          textAnchor="middle"
          fontSize="4.6"
          letterSpacing="1.1"
          fill="#8C6239"
          style={MONO}
        >
          MAISON VERRE
        </text>
        <line
          x1={labelX + labelW * 0.3}
          y1={labelY + labelH * 0.27}
          x2={labelX + labelW * 0.7}
          y2={labelY + labelH * 0.27}
          stroke="#B8AC99"
          strokeWidth="0.5"
        />
        <text
          x={CX}
          y={labelY + labelH * (labelSubtitle ? 0.5 : 0.56)}
          textAnchor="middle"
          fontSize={titleSize.toFixed(2)}
          fontWeight="500"
          letterSpacing="0.4"
          fill="#1C1917"
          style={SERIF}
        >
          {titleText}
        </text>
        {labelSubtitle ? (
          <text
            x={CX}
            y={labelY + labelH * 0.68}
            textAnchor="middle"
            fontSize="4.4"
            letterSpacing="0.6"
            fill="#57534E"
            style={MONO}
          >
            {labelSubtitle.toUpperCase()}
          </text>
        ) : null}
        {batchCode && !compact ? (
          <text
            x={CX}
            y={labelY + labelH * 0.86}
            textAnchor="middle"
            fontSize="4"
            letterSpacing="0.5"
            fill="#716B63"
            style={MONO}
          >
            {batchCode}
          </text>
        ) : (
          <text x={CX} y={labelY + labelH * 0.86} textAnchor="middle" fontSize="4" letterSpacing="0.5" fill="#716B63" style={MONO}>
            {size.replace("ml", " ML")}
          </text>
        )}
      </g>
    </svg>
  );
}
