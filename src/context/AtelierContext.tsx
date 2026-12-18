"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import type { BottleSize, Concentration, FragranceFamily } from "@/data/fragrances";
import type { GlassFinish } from "@/data/studio";

/* ──────────────────────────────────────────────────────────
 * Types
 * ────────────────────────────────────────────────────────── */

/** A bespoke composition built in the "Create a Scent" atelier. */
export interface CustomFormula {
  /** Deterministic id — identical compositions + labels share it. */
  id: string;
  /** Label line 1 — the fragrance title. */
  name: string;
  /** Label line 2 — optional initials or dedication. */
  dedication: string;
  family: FragranceFamily;
  /** 1–2 note ids per tier (see `src/data/notes.ts`). */
  topNoteIds: string[];
  heartNoteIds: string[];
  baseNoteIds: string[];
  concentration: Concentration;
  size: BottleSize;
  glass: GlassFinish;
  /** Compounding date printed on the label, e.g. `JANVIER 2027`. */
  labelDate: string;
  /** e.g. `LOT MV-27-014`. */
  batchCode: string;
  /** Total price in whole euros at the time the formula was composed. */
  price: number;
  /** ISO timestamp of when the formula was saved. */
  createdAt: string;
}

interface BagItemBase {
  /** Stable line id — identical products merge into a single line. */
  id: string;
  size: BottleSize;
  /** Unit price in whole euros, captured when the item was added. */
  unitPrice: number;
  quantity: number;
}

export interface SignatureBagItem extends BagItemBase {
  kind: "signature";
  fragranceId: string;
  name: string;
  catalogNumber: string;
}

export interface CustomBagItem extends BagItemBase {
  kind: "custom";
  formula: CustomFormula;
}

export type BagItem = SignatureBagItem | CustomBagItem;

/** Input accepted by `addBagItem` — the line id is derived automatically. */
export type NewBagItem =
  | (Omit<SignatureBagItem, "id" | "quantity"> & { quantity?: number })
  | (Omit<CustomBagItem, "id" | "quantity"> & { quantity?: number });

export interface AtelierContextValue {
  bagItems: BagItem[];
  savedFormulas: CustomFormula[];
  /** Total number of units in the bag. */
  itemCount: number;
  /** Sum of unit price × quantity across the bag, in whole euros. */
  totalPrice: number;
  isDrawerOpen: boolean;
  /** True once persisted state has been read from localStorage. */
  isHydrated: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addBagItem: (item: NewBagItem) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeBagItem: (id: string) => void;
  saveFormula: (formula: CustomFormula) => void;
  removeFormula: (id: string) => void;
  clearBag: () => void;
}

/* ──────────────────────────────────────────────────────────
 * Reducer
 * ────────────────────────────────────────────────────────── */

export const MAX_QUANTITY = 10;
const STORAGE_KEY = "maison-verre:atelier:v1";

interface AtelierState {
  bagItems: BagItem[];
  savedFormulas: CustomFormula[];
  isDrawerOpen: boolean;
  isHydrated: boolean;
}

type Action =
  | { type: "hydrate"; bagItems: BagItem[]; savedFormulas: CustomFormula[] }
  | { type: "openDrawer" }
  | { type: "closeDrawer" }
  | { type: "add"; item: NewBagItem }
  | { type: "updateQuantity"; id: string; quantity: number }
  | { type: "remove"; id: string }
  | { type: "saveFormula"; formula: CustomFormula }
  | { type: "removeFormula"; id: string }
  | { type: "clearBag" };

const initialState: AtelierState = {
  bagItems: [],
  savedFormulas: [],
  isDrawerOpen: false,
  isHydrated: false,
};

function clampQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) return 1;
  return Math.min(MAX_QUANTITY, Math.max(1, Math.round(quantity)));
}

export function getBagLineId(item: NewBagItem): string {
  return item.kind === "signature"
    ? `signature:${item.fragranceId}:${item.size}`
    : `custom:${item.formula.id}:${item.size}`;
}

function reducer(state: AtelierState, action: Action): AtelierState {
  switch (action.type) {
    case "hydrate":
      return {
        ...state,
        bagItems: action.bagItems,
        savedFormulas: action.savedFormulas,
        isHydrated: true,
      };
    case "openDrawer":
      return { ...state, isDrawerOpen: true };
    case "closeDrawer":
      return { ...state, isDrawerOpen: false };
    case "add": {
      const id = getBagLineId(action.item);
      const addQuantity = clampQuantity(action.item.quantity ?? 1);
      const existing = state.bagItems.find((line) => line.id === id);
      if (existing) {
        return {
          ...state,
          bagItems: state.bagItems.map((line) =>
            line.id === id ? { ...line, quantity: clampQuantity(line.quantity + addQuantity) } : line,
          ),
        };
      }
      const line = { ...action.item, id, quantity: addQuantity } as BagItem;
      return { ...state, bagItems: [...state.bagItems, line] };
    }
    case "updateQuantity": {
      if (action.quantity <= 0) {
        return { ...state, bagItems: state.bagItems.filter((line) => line.id !== action.id) };
      }
      return {
        ...state,
        bagItems: state.bagItems.map((line) =>
          line.id === action.id ? { ...line, quantity: clampQuantity(action.quantity) } : line,
        ),
      };
    }
    case "remove":
      return { ...state, bagItems: state.bagItems.filter((line) => line.id !== action.id) };
    case "saveFormula": {
      const others = state.savedFormulas.filter((formula) => formula.id !== action.formula.id);
      return { ...state, savedFormulas: [action.formula, ...others] };
    }
    case "removeFormula":
      return {
        ...state,
        savedFormulas: state.savedFormulas.filter((formula) => formula.id !== action.id),
      };
    case "clearBag":
      return { ...state, bagItems: [] };
    default:
      return state;
  }
}

/* ──────────────────────────────────────────────────────────
 * Persistence helpers (defensive — storage may be unavailable
 * or contain stale / tampered data)
 * ────────────────────────────────────────────────────────── */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isNoteIdList(value: unknown): value is string[] {
  return Array.isArray(value) && value.length >= 1 && value.length <= 2 && value.every((id) => typeof id === "string");
}

function isFormula(value: unknown): value is CustomFormula {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.dedication === "string" &&
    (value.family === "Woody" || value.family === "Floral" || value.family === "Citrus" || value.family === "Amber") &&
    isNoteIdList(value.topNoteIds) &&
    isNoteIdList(value.heartNoteIds) &&
    isNoteIdList(value.baseNoteIds) &&
    (value.concentration === "Eau de Parfum" || value.concentration === "Extrait") &&
    (value.size === 50 || value.size === 100) &&
    (value.glass === "clear" || value.glass === "amber" || value.glass === "smoked") &&
    typeof value.labelDate === "string" &&
    typeof value.batchCode === "string" &&
    typeof value.price === "number" &&
    Number.isFinite(value.price) &&
    typeof value.createdAt === "string"
  );
}

function isBagItem(value: unknown): value is BagItem {
  if (!isRecord(value)) return false;
  const baseValid =
    typeof value.id === "string" &&
    (value.size === 50 || value.size === 100) &&
    typeof value.unitPrice === "number" &&
    Number.isFinite(value.unitPrice) &&
    typeof value.quantity === "number" &&
    value.quantity >= 1;
  if (!baseValid) return false;
  if (value.kind === "signature") {
    return (
      typeof value.fragranceId === "string" &&
      typeof value.name === "string" &&
      typeof value.catalogNumber === "string"
    );
  }
  if (value.kind === "custom") return isFormula(value.formula);
  return false;
}

function readStorage(): { bagItems: BagItem[]; savedFormulas: CustomFormula[] } {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { bagItems: [], savedFormulas: [] };
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return { bagItems: [], savedFormulas: [] };
    const bagItems = Array.isArray(parsed.bagItems)
      ? parsed.bagItems.filter(isBagItem).map((line) => ({ ...line, quantity: clampQuantity(line.quantity) }))
      : [];
    const savedFormulas = Array.isArray(parsed.savedFormulas) ? parsed.savedFormulas.filter(isFormula) : [];
    return { bagItems, savedFormulas };
  } catch {
    return { bagItems: [], savedFormulas: [] };
  }
}

function writeStorage(bagItems: BagItem[], savedFormulas: CustomFormula[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ bagItems, savedFormulas }));
  } catch {
    // Storage full or unavailable (e.g. private mode) — state stays in memory.
  }
}

/* ──────────────────────────────────────────────────────────
 * Provider
 * ────────────────────────────────────────────────────────── */

const AtelierContext = createContext<AtelierContextValue | null>(null);

export function AtelierProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Read persisted state only after mount so the server-rendered HTML
  // (always an empty bag) matches the first client render.
  useEffect(() => {
    dispatch({ type: "hydrate", ...readStorage() });
  }, []);

  // Persist after hydration — never overwrite storage with the empty initial state.
  useEffect(() => {
    if (!state.isHydrated) return;
    writeStorage(state.bagItems, state.savedFormulas);
  }, [state.bagItems, state.savedFormulas, state.isHydrated]);

  // Keep multiple tabs in sync.
  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key !== STORAGE_KEY) return;
      dispatch({ type: "hydrate", ...readStorage() });
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const openDrawer = useCallback(() => dispatch({ type: "openDrawer" }), []);
  const closeDrawer = useCallback(() => dispatch({ type: "closeDrawer" }), []);
  const addBagItem = useCallback((item: NewBagItem) => dispatch({ type: "add", item }), []);
  const updateQuantity = useCallback(
    (id: string, quantity: number) => dispatch({ type: "updateQuantity", id, quantity }),
    [],
  );
  const removeBagItem = useCallback((id: string) => dispatch({ type: "remove", id }), []);
  const saveFormula = useCallback((formula: CustomFormula) => dispatch({ type: "saveFormula", formula }), []);
  const removeFormula = useCallback((id: string) => dispatch({ type: "removeFormula", id }), []);
  const clearBag = useCallback(() => dispatch({ type: "clearBag" }), []);

  const value = useMemo<AtelierContextValue>(() => {
    const itemCount = state.bagItems.reduce((sum, line) => sum + line.quantity, 0);
    const totalPrice = state.bagItems.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
    return {
      bagItems: state.bagItems,
      savedFormulas: state.savedFormulas,
      itemCount,
      totalPrice,
      isDrawerOpen: state.isDrawerOpen,
      isHydrated: state.isHydrated,
      openDrawer,
      closeDrawer,
      addBagItem,
      updateQuantity,
      removeBagItem,
      saveFormula,
      removeFormula,
      clearBag,
    };
  }, [
    state,
    openDrawer,
    closeDrawer,
    addBagItem,
    updateQuantity,
    removeBagItem,
    saveFormula,
    removeFormula,
    clearBag,
  ]);

  return <AtelierContext.Provider value={value}>{children}</AtelierContext.Provider>;
}

export function useAtelier(): AtelierContextValue {
  const context = useContext(AtelierContext);
  if (!context) {
    throw new Error("useAtelier must be used within an <AtelierProvider>.");
  }
  return context;
}
