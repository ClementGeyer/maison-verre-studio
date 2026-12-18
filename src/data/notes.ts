import type { FragranceFamily } from "./fragrances";

export type NoteTier = "Top" | "Heart" | "Base";

/** Relative contribution (0–1) of a raw material to each scent family. */
export type ProfileWeights = Record<FragranceFamily, number>;

export interface Note {
  id: string;
  name: string;
  tier: NoteTier;
  /** Botanical / material origin. */
  origin: string;
  /** Short sensory descriptor. */
  descriptor: string;
  profile: ProfileWeights;
  /** Surcharge in euros applied to a bespoke 50ml formula (0 for standard materials). */
  priceModifier: number;
  /** Rare absolute or precious material. */
  isRare: boolean;
}

export const noteTiers: readonly NoteTier[] = ["Top", "Heart", "Base"];

export const notes: readonly Note[] = [
  // ─── Top ──────────────────────────────────────────────
  {
    id: "calabrian-bergamot",
    name: "Calabrian Bergamot",
    tier: "Top",
    origin: "Reggio Calabria, Italy",
    descriptor: "Sparkling, green-sweet citrus peel",
    profile: { Woody: 0, Floral: 0.15, Citrus: 0.85, Amber: 0 },
    priceModifier: 0,
    isRare: false,
  },
  {
    id: "pink-peppercorn",
    name: "Pink Peppercorn",
    tier: "Top",
    origin: "Réunion Island",
    descriptor: "Rosy, crackling spice",
    profile: { Woody: 0.3, Floral: 0.2, Citrus: 0.2, Amber: 0.3 },
    priceModifier: 0,
    isRare: false,
  },
  {
    id: "white-pepper",
    name: "White Pepper",
    tier: "Top",
    origin: "Kampot, Cambodia",
    descriptor: "Dry, mineral heat",
    profile: { Woody: 0.6, Floral: 0, Citrus: 0.2, Amber: 0.2 },
    priceModifier: 0,
    isRare: false,
  },
  {
    id: "green-fig-leaf",
    name: "Green Fig Leaf",
    tier: "Top",
    origin: "Provence, France",
    descriptor: "Milky, sap-green and lactonic",
    profile: { Woody: 0.5, Floral: 0.2, Citrus: 0.3, Amber: 0 },
    priceModifier: 6,
    isRare: false,
  },
  {
    id: "violet-leaf",
    name: "Violet Leaf Absolute",
    tier: "Top",
    origin: "Grasse, France",
    descriptor: "Cucumber-cool, watery green",
    profile: { Woody: 0.2, Floral: 0.6, Citrus: 0.2, Amber: 0 },
    priceModifier: 12,
    isRare: true,
  },
  {
    id: "yuzu",
    name: "Yuzu Zest",
    tier: "Top",
    origin: "Kōchi, Japan",
    descriptor: "Tart, luminous grapefruit-mandarin",
    profile: { Woody: 0, Floral: 0.1, Citrus: 0.9, Amber: 0 },
    priceModifier: 8,
    isRare: false,
  },

  // ─── Heart ────────────────────────────────────────────
  {
    id: "orange-blossom",
    name: "Bitter Orange Blossom",
    tier: "Heart",
    origin: "Grasse, France",
    descriptor: "Honeyed, clean white petals",
    profile: { Woody: 0, Floral: 0.7, Citrus: 0.3, Amber: 0 },
    priceModifier: 10,
    isRare: false,
  },
  {
    id: "florentine-orris",
    name: "Florentine Orris Butter",
    tier: "Heart",
    origin: "Tuscany, Italy",
    descriptor: "Powdery, cool, suede-like",
    profile: { Woody: 0.2, Floral: 0.7, Citrus: 0, Amber: 0.1 },
    priceModifier: 38,
    isRare: true,
  },
  {
    id: "rose-centifolia",
    name: "Rose de Mai Absolute",
    tier: "Heart",
    origin: "Grasse, France",
    descriptor: "Honeyed, peppery, jammy rose",
    profile: { Woody: 0, Floral: 0.9, Citrus: 0, Amber: 0.1 },
    priceModifier: 32,
    isRare: true,
  },
  {
    id: "atlas-cedar",
    name: "Atlas Cedar",
    tier: "Heart",
    origin: "Middle Atlas, Morocco",
    descriptor: "Pencil-shavings, dry and bright",
    profile: { Woody: 0.9, Floral: 0, Citrus: 0, Amber: 0.1 },
    priceModifier: 0,
    isRare: false,
  },
  {
    id: "smoked-black-tea",
    name: "Smoked Black Tea",
    tier: "Heart",
    origin: "Fujian, China",
    descriptor: "Leathery, pine-smoked leaf",
    profile: { Woody: 0.6, Floral: 0, Citrus: 0, Amber: 0.4 },
    priceModifier: 4,
    isRare: false,
  },
  {
    id: "labdanum",
    name: "Labdanum Resin",
    tier: "Heart",
    origin: "Andalusia, Spain",
    descriptor: "Ambery, leathery, warm",
    profile: { Woody: 0.2, Floral: 0, Citrus: 0, Amber: 0.8 },
    priceModifier: 6,
    isRare: false,
  },
  {
    id: "sea-fennel",
    name: "Sea Fennel",
    tier: "Heart",
    origin: "Brittany, France",
    descriptor: "Saline, anisic, coastal",
    profile: { Woody: 0.1, Floral: 0.1, Citrus: 0.6, Amber: 0.2 },
    priceModifier: 4,
    isRare: false,
  },

  // ─── Base ─────────────────────────────────────────────
  {
    id: "haitian-vetiver",
    name: "Haitian Vetiver",
    tier: "Base",
    origin: "Les Cayes, Haiti",
    descriptor: "Earthy, smoky, grapefruit-tinged",
    profile: { Woody: 0.8, Floral: 0, Citrus: 0.2, Amber: 0 },
    priceModifier: 0,
    isRare: false,
  },
  {
    id: "guaiac-wood",
    name: "Guaiac Wood",
    tier: "Base",
    origin: "Gran Chaco, Paraguay",
    descriptor: "Tarry, smoky, rose-tinged wood",
    profile: { Woody: 0.8, Floral: 0.1, Citrus: 0, Amber: 0.1 },
    priceModifier: 0,
    isRare: false,
  },
  {
    id: "ambrette-seed",
    name: "Ambrette Seed",
    tier: "Base",
    origin: "Ecuador",
    descriptor: "Botanical musk, pear-skin soft",
    profile: { Woody: 0.1, Floral: 0.6, Citrus: 0, Amber: 0.3 },
    priceModifier: 24,
    isRare: true,
  },
  {
    id: "benzoin-siam",
    name: "Benzoin Siam",
    tier: "Base",
    origin: "Laos",
    descriptor: "Vanillic balsam, warm and glowing",
    profile: { Woody: 0, Floral: 0.1, Citrus: 0, Amber: 0.9 },
    priceModifier: 0,
    isRare: false,
  },
  {
    id: "tonka-bean",
    name: "Tonka Bean",
    tier: "Base",
    origin: "Venezuela",
    descriptor: "Almond, hay, toasted sweetness",
    profile: { Woody: 0.1, Floral: 0, Citrus: 0, Amber: 0.9 },
    priceModifier: 0,
    isRare: false,
  },
  {
    id: "oud-assam",
    name: "Assam Oud Oil",
    tier: "Base",
    origin: "Assam, India",
    descriptor: "Dark, animalic, resinous wood",
    profile: { Woody: 0.7, Floral: 0, Citrus: 0, Amber: 0.3 },
    priceModifier: 55,
    isRare: true,
  },
  {
    id: "white-musk",
    name: "White Musk",
    tier: "Base",
    origin: "Atelier accord",
    descriptor: "Clean skin, cotton, soft radiance",
    profile: { Woody: 0.2, Floral: 0.4, Citrus: 0.2, Amber: 0.2 },
    priceModifier: 0,
    isRare: false,
  },
];

export function getNotesByTier(tier: NoteTier): Note[] {
  return notes.filter((note) => note.tier === tier);
}

export function getNoteById(id: string): Note | undefined {
  return notes.find((note) => note.id === id);
}
