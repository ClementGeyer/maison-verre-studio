import type { BottleSize, FragranceFamily } from "./fragrances";
import { fragranceFamilies } from "./fragrances";
import { getNoteById, noteTiers, type Note, type NoteTier } from "./notes";

/* ──────────────────────────────────────────────────────────
 * Bespoke Scent Studio — configuration data & pure helpers.
 * Everything here is deterministic so the studio renders
 * identically at build time (static export) and in the browser.
 * ────────────────────────────────────────────────────────── */

export type GlassFinish = "clear" | "amber" | "smoked";

export interface StudioFamily {
  family: FragranceFamily;
  /** Lowercase URL value used by `/create/?family=`. */
  slug: string;
  /** Short French epithet shown on the editorial card. */
  epithet: string;
  mood: string;
  /** Signature raw materials highlighted on the family card. */
  materials: readonly string[];
  /** Base liquid colour for this family. */
  liquid: string;
  /** Swatch used in the olfactory balance meter. */
  swatch: string;
  /** Starting pyramid applied when the family is chosen (until the user edits notes). */
  suggested: Record<NoteTier, readonly string[]>;
  /** Default label title (until the user edits it). */
  defaultName: string;
}

export const STUDIO_FAMILIES: readonly StudioFamily[] = [
  {
    family: "Woody",
    slug: "woody",
    epithet: "Bois sec",
    mood: "Planed cedar, smoked tea and vetiver root — quiet, mineral and architectural.",
    materials: ["Atlas Cedar", "Haitian Vetiver", "Guaiac Wood"],
    liquid: "#D8C69C",
    swatch: "#8C6239",
    suggested: { Top: ["white-pepper"], Heart: ["atlas-cedar"], Base: ["haitian-vetiver"] },
    defaultName: "Cèdre d'Hiver",
  },
  {
    family: "Floral",
    slug: "floral",
    epithet: "Pétales poudrés",
    mood: "Orris butter, rose de mai and orange blossom — powdered petals worn close to the skin.",
    materials: ["Rose de Mai", "Florentine Orris", "Ambrette Seed"],
    liquid: "#ECD2C8",
    swatch: "#B07F7A",
    suggested: { Top: ["pink-peppercorn"], Heart: ["orange-blossom"], Base: ["white-musk"] },
    defaultName: "Fleur de Givre",
  },
  {
    family: "Citrus",
    slug: "citrus",
    epithet: "Zeste lumineux",
    mood: "Cold-pressed bergamot, yuzu and sea fennel — bright, saline and sunlit.",
    materials: ["Calabrian Bergamot", "Yuzu Zest", "Sea Fennel"],
    liquid: "#E3E0AE",
    swatch: "#9C8F3A",
    suggested: { Top: ["calabrian-bergamot"], Heart: ["sea-fennel"], Base: ["white-musk"] },
    defaultName: "Zeste Salé",
  },
  {
    family: "Amber",
    slug: "amber",
    epithet: "Résine chaude",
    mood: "Labdanum, benzoin and tonka — a slow resinous glow, warm as lamplight on wood.",
    materials: ["Labdanum Resin", "Benzoin Siam", "Tonka Bean"],
    liquid: "#C98F4E",
    swatch: "#A5562B",
    suggested: { Top: ["pink-peppercorn"], Heart: ["labdanum"], Base: ["benzoin-siam"] },
    defaultName: "Ambre Lent",
  },
];

export function getStudioFamily(family: FragranceFamily): StudioFamily {
  return STUDIO_FAMILIES.find((entry) => entry.family === family) ?? STUDIO_FAMILIES[0];
}

/** Parses `?family=` (case-insensitive). Unknown values are ignored. */
export function familyFromParam(value: string | null | undefined): FragranceFamily | null {
  if (!value) return null;
  const slug = value.trim().toLowerCase();
  return STUDIO_FAMILIES.find((entry) => entry.slug === slug)?.family ?? null;
}

export interface SizeOption {
  size: BottleSize;
  label: string;
  concentration: "Eau de Parfum";
  price: number;
}

export const SIZE_OPTIONS: readonly SizeOption[] = [
  { size: 50, label: "50 ml", concentration: "Eau de Parfum", price: 185 },
  { size: 100, label: "100 ml", concentration: "Eau de Parfum", price: 265 },
];

export interface GlassOption {
  id: GlassFinish;
  name: string;
  surcharge: number;
  description: string;
}

export const GLASS_OPTIONS: readonly GlassOption[] = [
  {
    id: "clear",
    name: "Clear Flint",
    surcharge: 0,
    description: "Water-clear flint glass that shows the true colour of your juice.",
  },
  {
    id: "amber",
    name: "Apothecary Amber",
    surcharge: 10,
    description: "Light-shielding brown glass, as in the old pharmacies of the Marais.",
  },
  {
    id: "smoked",
    name: "Smoked Glass",
    surcharge: 15,
    description: "Grey-smoked glass with a hand-polished, weighted base.",
  },
];

export function getGlassOption(id: GlassFinish): GlassOption {
  return GLASS_OPTIONS.find((option) => option.id === id) ?? GLASS_OPTIONS[0];
}

export function getSizeOption(size: BottleSize): SizeOption {
  return SIZE_OPTIONS.find((option) => option.size === size) ?? SIZE_OPTIONS[0];
}

/** Deterministic compounding-date options printed on the label. */
export const LABEL_DATES: readonly string[] = [
  "JANVIER 2027",
  "FÉVRIER 2027",
  "HIVER 2027",
  "PRINTEMPS 2027",
  "LE MARAIS · 2027",
];

export const LABEL_LINE1_MAX = 24;
export const LABEL_LINE2_MAX = 28;
export const MIN_NOTES_PER_TIER = 1;
export const MAX_NOTES_PER_TIER = 2;

export const TIER_COPY: Record<NoteTier, { label: string; hint: string }> = {
  Top: { label: "Top Notes", hint: "The opening — first fifteen minutes" },
  Heart: { label: "Heart Notes", hint: "The character — two to four hours" },
  Base: { label: "Base Notes", hint: "The memory — into the evening" },
};

export type NoteSelection = Record<NoteTier, string[]>;

export interface StudioConfig {
  family: FragranceFamily | null;
  notes: NoteSelection;
  size: BottleSize;
  glass: GlassFinish;
  line1: string;
  line2: string;
  labelDate: string;
}

export function emptyNoteSelection(): NoteSelection {
  return { Top: [], Heart: [], Base: [] };
}

export function suggestedNotes(family: FragranceFamily): NoteSelection {
  const { suggested } = getStudioFamily(family);
  return { Top: [...suggested.Top], Heart: [...suggested.Heart], Base: [...suggested.Base] };
}

export function createInitialConfig(family: FragranceFamily | null): StudioConfig {
  return {
    family,
    notes: family ? suggestedNotes(family) : emptyNoteSelection(),
    size: 50,
    glass: "clear",
    line1: family ? getStudioFamily(family).defaultName : "Cèdre d'Hiver",
    line2: "",
    labelDate: LABEL_DATES[0],
  };
}

export function selectedNotes(selection: NoteSelection, tier?: NoteTier): Note[] {
  const tiers = tier ? [tier] : noteTiers;
  return tiers.flatMap((t) => selection[t].map(getNoteById).filter((note): note is Note => Boolean(note)));
}

export function noteCount(selection: NoteSelection): number {
  return noteTiers.reduce((sum, tier) => sum + selection[tier].length, 0);
}

/* ──────────────────────────────────────────────────────────
 * Pricing
 * ────────────────────────────────────────────────────────── */

export interface PriceBreakdown {
  base: number;
  glass: number;
  notes: number;
  total: number;
}

export function computePrice(config: StudioConfig): PriceBreakdown {
  const base = getSizeOption(config.size).price;
  const glass = getGlassOption(config.glass).surcharge;
  const notes = selectedNotes(config.notes).reduce((sum, note) => sum + note.priceModifier, 0);
  return { base, glass, notes, total: base + glass + notes };
}

/* ──────────────────────────────────────────────────────────
 * Olfactory balance
 * ────────────────────────────────────────────────────────── */

export type Balance = Record<FragranceFamily, number>;

/** Weight of the chosen family relative to a single note. */
const FAMILY_WEIGHT = 1.5;

function rawBalance(config: StudioConfig, baseNoteEmphasis = 1): Balance {
  const totals: Balance = { Woody: 0, Floral: 0, Citrus: 0, Amber: 0 };
  if (config.family) totals[config.family] += FAMILY_WEIGHT;
  for (const tier of noteTiers) {
    const weight = tier === "Base" ? baseNoteEmphasis : 1;
    for (const note of selectedNotes(config.notes, tier)) {
      for (const family of fragranceFamilies) totals[family] += note.profile[family] * weight;
    }
  }
  return totals;
}

/** Percentages (integers summing to 100, or all 0 when nothing is chosen). */
export function computeBalance(config: StudioConfig): Balance {
  const totals = rawBalance(config);
  const sum = fragranceFamilies.reduce((acc, family) => acc + totals[family], 0);
  const result: Balance = { Woody: 0, Floral: 0, Citrus: 0, Amber: 0 };
  if (sum <= 0) return result;

  // Largest-remainder rounding so the four segments always total 100%.
  const exact = fragranceFamilies.map((family) => ({ family, value: (totals[family] / sum) * 100 }));
  let assigned = 0;
  for (const entry of exact) {
    result[entry.family] = Math.floor(entry.value);
    assigned += result[entry.family];
  }
  const byRemainder = [...exact].sort((a, b) => (b.value % 1) - (a.value % 1));
  for (let i = 0; i < 100 - assigned; i += 1) result[byRemainder[i % byRemainder.length].family] += 1;
  return result;
}

/* ──────────────────────────────────────────────────────────
 * Liquid tint — blended from family colours, with the base
 * notes weighted more heavily (they colour a real juice most).
 * ────────────────────────────────────────────────────────── */

const NEUTRAL_LIQUID = "#E9E1CF";

function hexToRgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.replace("#", ""), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function rgbToHex([r, g, b]: [number, number, number]): string {
  return `#${[r, g, b].map((c) => Math.round(c).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

export function computeLiquidColor(config: StudioConfig): string {
  const totals = rawBalance(config, 2);
  const sum = fragranceFamilies.reduce((acc, family) => acc + totals[family], 0);
  if (sum <= 0) return NEUTRAL_LIQUID;
  const mixed: [number, number, number] = [0, 0, 0];
  for (const family of fragranceFamilies) {
    const rgb = hexToRgb(getStudioFamily(family).liquid);
    const share = totals[family] / sum;
    for (let i = 0; i < 3; i += 1) mixed[i] += rgb[i] * share;
  }
  return rgbToHex(mixed);
}

/* ──────────────────────────────────────────────────────────
 * Identity — deterministic batch code & formula id
 * ────────────────────────────────────────────────────────── */

/** FNV-1a 32-bit hash. */
function hash(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function compositionKey(config: StudioConfig): string {
  const notes = noteTiers.map((tier) => [...config.notes[tier]].sort().join("+")).join("|");
  return [config.family ?? "none", notes, config.size, config.glass].join("/");
}

/** e.g. `LOT MV-27-014` — stable for a given composition and label year. */
export function computeBatchCode(config: StudioConfig): string {
  const year = /(\d{4})/.exec(config.labelDate)?.[1] ?? "2027";
  const lot = (hash(compositionKey(config)) % 999) + 1;
  return `LOT MV-${year.slice(2)}-${String(lot).padStart(3, "0")}`;
}

/** Identical configurations (composition + label) share an id, so they merge in the bag. */
export function computeFormulaId(config: StudioConfig): string {
  const label = [config.line1.trim(), config.line2.trim(), config.labelDate].join("|");
  return `mv-${hash(`${compositionKey(config)}#${label}`).toString(36)}`;
}

/* ──────────────────────────────────────────────────────────
 * Validation
 * ────────────────────────────────────────────────────────── */

export interface StepStatus {
  family: boolean;
  notes: boolean;
  flacon: boolean;
  label: boolean;
}

export function tierIsValid(selection: NoteSelection, tier: NoteTier): boolean {
  const count = selection[tier].length;
  return count >= MIN_NOTES_PER_TIER && count <= MAX_NOTES_PER_TIER;
}

export function computeStepStatus(config: StudioConfig): StepStatus {
  return {
    family: config.family !== null,
    notes: noteTiers.every((tier) => tierIsValid(config.notes, tier)),
    flacon: true,
    label: config.line1.trim().length > 0,
  };
}

/** Human-readable list of what still needs doing before the formula can be saved. */
export function missingRequirements(config: StudioConfig): string[] {
  const status = computeStepStatus(config);
  const missing: string[] = [];
  if (!status.family) missing.push("choose a scent family");
  for (const tier of noteTiers) {
    if (!tierIsValid(config.notes, tier)) missing.push(`pick 1–2 ${tier.toLowerCase()} notes`);
  }
  if (!status.label) missing.push("name your fragrance");
  return missing;
}
