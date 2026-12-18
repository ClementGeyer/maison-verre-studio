export type FragranceFamily = "Woody" | "Floral" | "Citrus" | "Amber";

export type Concentration = "Eau de Parfum" | "Extrait";

export type BottleSize = 50 | 100;

/** Integer score on a 1–5 scale. */
export type Score = 1 | 2 | 3 | 4 | 5;

export interface FragrancePyramid {
  top: string;
  heart: string;
  base: string;
}

export interface Fragrance {
  /** URL-safe identifier, stable across releases. */
  id: string;
  /** Catalog number, e.g. "No. 01". */
  catalogNumber: string;
  name: string;
  family: FragranceFamily;
  concentration: Concentration;
  /** Perfume oil concentration in percent. */
  concentrationPercent: number;
  /** Prices in whole euros, keyed by bottle size in ml. */
  prices: Record<BottleSize, number>;
  notes: FragrancePyramid;
  longevity: Score;
  sillage: Score;
  /** Hex tint used for the liquid inside the inline SVG bottle. */
  liquidTint: string;
  /** Short line on where the composition was formulated / sourced. */
  origin: string;
  /** One-sentence editorial description. */
  description: string;
}

export const fragrances: readonly Fragrance[] = [
  {
    id: "cedre-blanc",
    catalogNumber: "No. 01",
    name: "Cèdre Blanc",
    family: "Woody",
    concentration: "Eau de Parfum",
    concentrationPercent: 18,
    prices: { 50: 165, 100: 240 },
    notes: { top: "White Pepper", heart: "Atlas Cedar", base: "Dry Vetiver" },
    longevity: 4,
    sillage: 3,
    liquidTint: "#E9DFC9",
    origin: "Composed in our Le Marais atelier; Atlas cedar distilled in the Middle Atlas, Morocco.",
    description: "A pale, mineral cedar — sun on planed wood, pepper caught in the grain.",
  },
  {
    id: "figue-d-ombre",
    catalogNumber: "No. 02",
    name: "Figue d'Ombre",
    family: "Woody",
    concentration: "Eau de Parfum",
    concentrationPercent: 18,
    prices: { 50: 170, 100: 245 },
    notes: { top: "Green Fig Leaf", heart: "Smoked Black Tea", base: "Guaiac Wood" },
    longevity: 4,
    sillage: 3,
    liquidTint: "#B9B48A",
    origin: "Fig leaf absolute macerated in Grasse; blended and aged in Le Marais.",
    description: "Shade beneath a fig tree at dusk, a cup of lapsang left to cool on stone.",
  },
  {
    id: "neroli-froid",
    catalogNumber: "No. 03",
    name: "Néroli Froid",
    family: "Citrus",
    concentration: "Eau de Parfum",
    concentrationPercent: 15,
    prices: { 50: 155, 100: 225 },
    notes: { top: "Bergamot Rind", heart: "Bitter Orange Blossom", base: "White Musk" },
    longevity: 3,
    sillage: 2,
    liquidTint: "#F1E6C2",
    origin: "Orange blossom picked at dawn near Grasse and steam-distilled the same morning.",
    description: "Cold-pressed light: neroli kept crisp, clean and close to the skin.",
  },
  {
    id: "iris-poudre",
    catalogNumber: "No. 04",
    name: "Iris Poudré",
    family: "Floral",
    concentration: "Extrait",
    concentrationPercent: 22,
    prices: { 50: 195, 100: 280 },
    notes: { top: "Violet Leaf", heart: "Florentine Orris", base: "Ambrette Seed" },
    longevity: 5,
    sillage: 3,
    liquidTint: "#D9C8CF",
    origin: "Orris butter from rhizomes aged three years in Tuscany, finished in Grasse.",
    description: "Cool, suede-soft orris — the hush of powder on a linen glove.",
  },
  {
    id: "ambre-fume",
    catalogNumber: "No. 05",
    name: "Ambre Fumé",
    family: "Amber",
    concentration: "Extrait",
    concentrationPercent: 24,
    prices: { 50: 210, 100: 295 },
    notes: { top: "Pink Peppercorn", heart: "Labdanum Resin", base: "Benzoin Siam & Tonka" },
    longevity: 5,
    sillage: 4,
    liquidTint: "#B9773F",
    origin: "Labdanum from Andalusian cistus, tinctured slowly in our Le Marais cellar.",
    description: "Resin warmed over embers — a low, glowing amber that lingers into morning.",
  },
  {
    id: "bergamote-sel",
    catalogNumber: "No. 06",
    name: "Bergamote Sel",
    family: "Citrus",
    concentration: "Eau de Parfum",
    concentrationPercent: 16,
    prices: { 50: 160, 100: 230 },
    notes: { top: "Calabrian Bergamot", heart: "Sea Fennel", base: "Pale Driftwood" },
    longevity: 3,
    sillage: 3,
    liquidTint: "#D6DCC8",
    origin: "Calabrian bergamot cold-pressed in Reggio; sea fennel tincture from Brittany.",
    description: "Salt air over a citrus grove — bright, saline and quietly sunlit.",
  },
] as const;

export const fragranceFamilies: readonly FragranceFamily[] = ["Woody", "Floral", "Citrus", "Amber"];

export function getFragranceById(id: string): Fragrance | undefined {
  return fragrances.find((fragrance) => fragrance.id === id);
}

export function formatEuro(amount: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(amount);
}
