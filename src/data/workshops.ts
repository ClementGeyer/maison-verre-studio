export interface Workshop {
  id: string;
  title: string;
  /** Duration in minutes. */
  durationMinutes: number;
  /** Human-readable duration label, e.g. "2 hours" or "90 min". */
  durationLabel: string;
  /** Price per guest in whole euros. */
  pricePerGuest: number;
  /** Largest party a single booking can hold. */
  maxGuests: number;
  /** One-line promise shown on the selection card. */
  highlight: string;
  summary: string;
  includes: readonly string[];
  /** Start times offered on each open studio day (24h, Europe/Paris). */
  timeSlots: readonly string[];
}

/** Daily start times shared by every atelier. */
export const STUDIO_TIME_SLOTS: readonly string[] = ["10:30", "14:00", "17:30"];

/** A single booking is capped at six guests. */
export const MAX_PARTY_SIZE = 6;

export const workshops: readonly Workshop[] = [
  {
    id: "introduction-to-perfumery",
    title: "Introduction to Perfumery",
    durationMinutes: 120,
    durationLabel: "2 hours",
    pricePerGuest: 140,
    maxGuests: MAX_PARTY_SIZE,
    highlight: "Blend & take home a 30 ml Eau de Parfum.",
    summary:
      "An unhurried primer at the perfumer's organ — learn to smell in families, read a pyramid and compose your first accord.",
    includes: ["Guided smelling of 24 raw materials", "30 ml Eau de Parfum to take home", "Printed formula card"],
    timeSlots: STUDIO_TIME_SLOTS,
  },
  {
    id: "private-formula-atelier",
    title: "Private Formula Atelier",
    durationMinutes: 180,
    durationLabel: "3 hours",
    pricePerGuest: 240,
    maxGuests: MAX_PARTY_SIZE,
    highlight: "Guided study of 30 raw materials + 50 ml custom-labelled flacon.",
    summary:
      "A guided study of thirty raw materials with an atelier perfumer, ending with your own formula bottled in a custom-labelled flacon.",
    includes: ["Guided study of 30 raw materials", "50 ml custom-labelled flacon", "Formula archived for refills"],
    timeSlots: STUDIO_TIME_SLOTS,
  },
  {
    id: "evening-raw-materials-tasting",
    title: "Evening Raw Materials Tasting",
    durationMinutes: 90,
    durationLabel: "90 min",
    pricePerGuest: 95,
    maxGuests: MAX_PARTY_SIZE,
    highlight: "Olfactory tasting of 18 Grasse absolutes with champagne.",
    summary:
      "Rare Grasse absolutes, tinctures and resins presented on blotters, poured alongside a glass of champagne.",
    includes: ["18 Grasse absolutes on blotters", "Champagne pairing", "Take-home blotter set"],
    timeSlots: STUDIO_TIME_SLOTS,
  },
];

/* ──────────────────────────────────────────────────────────
 * Optional per-guest add-ons
 * ────────────────────────────────────────────────────────── */

export interface WorkshopAddOn {
  id: string;
  name: string;
  /** Price per guest in whole euros. */
  pricePerGuest: number;
  description: string;
}

export const WORKSHOP_ADD_ONS: readonly WorkshopAddOn[] = [
  {
    id: "linen-gift-box",
    name: "Linen Gift Box",
    pricePerGuest: 18,
    description: "Your flacon wrapped in an undyed linen box, tied with brass thread.",
  },
  {
    id: "brass-cap-engraving",
    name: "Brass Cap Engraving",
    pricePerGuest: 25,
    description: "Initials or a short date hand-engraved on the brass cap.",
  },
  {
    id: "travel-vial",
    name: "Extra 10 ml Travel Vial",
    pricePerGuest: 30,
    description: "A second pour of your blend in a slim 10 ml travel vial.",
  },
];

/* ──────────────────────────────────────────────────────────
 * Studio
 * ────────────────────────────────────────────────────────── */

export const STUDIO_ADDRESS = {
  name: "Maison Verre — Atelier du Marais",
  street: "14 Rue des Archives",
  city: "75004 Paris",
} as const;

/* ──────────────────────────────────────────────────────────
 * Deterministic January 2027 studio calendar
 * The studio opens Tuesday–Sunday and is closed on Mondays.
 * Availability is derived from a fixed formula (no Date.now(),
 * no randomness) so it is identical on the server and client.
 * ────────────────────────────────────────────────────────── */

export const CALENDAR_YEAR = 2027;
/** Zero-based month index (0 = January). */
export const CALENDAR_MONTH = 0;
export const CALENDAR_MONTH_LABEL = "January 2027";
export const CALENDAR_MONTH_NAME = "January";

export type Weekday = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";

export const WEEKDAY_NAMES: Record<Weekday, string> = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
  Sun: "Sunday",
};

/** Calendar columns, Monday first (European convention). */
export const CALENDAR_COLUMNS: readonly Weekday[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export interface StudioSlot {
  time: string;
  /** Seats still available for this slot (0 = full). */
  seatsLeft: number;
}

export type StudioDayStatus = "open" | "closed" | "full";

export interface StudioDay {
  /** ISO date, e.g. "2027-01-05". */
  date: string;
  dayOfMonth: number;
  weekday: Weekday;
  /** `closed` on Mondays, `full` when every slot of every atelier is sold out. */
  status: StudioDayStatus;
  /** Slots per workshop id (empty when closed). */
  slots: Record<string, StudioSlot[]>;
}

const WEEKDAYS_FROM_SUNDAY: readonly Weekday[] = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** 1 January 2027 is a Friday. Weekday index (0 = Sunday) for a January 2027 day. */
function weekdayIndex(dayOfMonth: number): number {
  const JAN_1_2027_INDEX = 5; // Friday
  return (JAN_1_2027_INDEX + dayOfMonth - 1) % 7;
}

/** Number of leading blank cells in a Monday-first grid (Friday → 4). */
export const CALENDAR_LEADING_BLANKS = (weekdayIndex(1) + 6) % 7;

/** Fully booked studio days — a handful of sold-out dates. */
const FULL_DAYS: ReadonlySet<number> = new Set([9, 14, 24, 29]);

/** Deterministic seat count derived from day, workshop and slot positions. */
function seatsFor(dayOfMonth: number, workshopIndex: number, slotIndex: number): number {
  const seed = (dayOfMonth * 7 + workshopIndex * 13 + slotIndex * 5) % 11;
  // Roughly one in five slots is sold out.
  if (seed % 5 === 0) return 0;
  return 1 + (seed % MAX_PARTY_SIZE);
}

function pad(value: number): string {
  return value.toString().padStart(2, "0");
}

function buildJanuary2027(): StudioDay[] {
  const days: StudioDay[] = [];
  for (let day = 1; day <= 31; day += 1) {
    const weekday = WEEKDAYS_FROM_SUNDAY[weekdayIndex(day)];
    const isClosed = weekday === "Mon";
    const isFull = !isClosed && FULL_DAYS.has(day);
    const slots: Record<string, StudioSlot[]> = {};

    workshops.forEach((workshop, workshopIndex) => {
      slots[workshop.id] = isClosed
        ? []
        : workshop.timeSlots.map((time, slotIndex) => ({
            time,
            seatsLeft: isFull ? 0 : seatsFor(day, workshopIndex, slotIndex),
          }));
    });

    days.push({
      date: `${CALENDAR_YEAR}-${pad(CALENDAR_MONTH + 1)}-${pad(day)}`,
      dayOfMonth: day,
      weekday,
      status: isClosed ? "closed" : isFull ? "full" : "open",
      slots,
    });
  }
  return days;
}

export const studioCalendar: readonly StudioDay[] = buildJanuary2027();

export function getWorkshopById(id: string): Workshop | undefined {
  return workshops.find((workshop) => workshop.id === id);
}

export function getStudioDay(date: string): StudioDay | undefined {
  return studioCalendar.find((day) => day.date === date);
}

/** True when at least one slot of the given atelier still has seats on this day. */
export function isDayBookable(day: StudioDay, workshopId: string): boolean {
  if (day.status !== "open") return false;
  return (day.slots[workshopId] ?? []).some((slot) => slot.seatsLeft > 0);
}

/** e.g. "Tuesday 5 January 2027". */
export function formatStudioDate(day: StudioDay): string {
  return `${WEEKDAY_NAMES[day.weekday]} ${day.dayOfMonth} ${CALENDAR_MONTH_NAME} ${CALENDAR_YEAR}`;
}
