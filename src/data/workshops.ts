export interface Workshop {
  id: string;
  title: string;
  /** Duration in minutes. */
  durationMinutes: number;
  /** Human-readable duration label, e.g. "2h" or "90m". */
  durationLabel: string;
  /** Price per guest in whole euros. */
  pricePerGuest: number;
  maxGuests: number;
  summary: string;
  includes: readonly string[];
  /** Start times offered on each open studio day (24h, Europe/Paris). */
  timeSlots: readonly string[];
}

export const workshops: readonly Workshop[] = [
  {
    id: "introduction-to-perfumery",
    title: "Introduction to Perfumery",
    durationMinutes: 120,
    durationLabel: "2h",
    pricePerGuest: 140,
    maxGuests: 8,
    summary:
      "An unhurried primer on the perfumer's organ — learn to smell in families, read a pyramid, and compose a first 15ml accord.",
    includes: ["Guided smelling of 24 raw materials", "15ml personal accord", "Printed formula card"],
    timeSlots: ["11:00", "15:00"],
  },
  {
    id: "private-formula-atelier",
    title: "Private Formula Atelier",
    durationMinutes: 180,
    durationLabel: "3h",
    pricePerGuest: 240,
    maxGuests: 2,
    summary:
      "One-to-one with an atelier perfumer to build, adjust and bottle your own 50ml Eau de Parfum, with your formula archived for reorders.",
    includes: ["One-to-one perfumer session", "50ml engraved bottle", "Formula archived for refills"],
    timeSlots: ["10:30", "14:30"],
  },
  {
    id: "evening-raw-materials-tasting",
    title: "Evening Raw Materials Tasting",
    durationMinutes: 90,
    durationLabel: "90m",
    pricePerGuest: 95,
    maxGuests: 10,
    summary:
      "After hours in the studio: rare absolutes, tinctures and resins presented on blotters alongside a glass of natural wine.",
    includes: ["Twelve rare absolutes", "Natural wine pairing", "Take-home blotter set"],
    timeSlots: ["19:00"],
  },
];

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

export type Weekday = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";

export interface StudioSlot {
  time: string;
  /** Seats still available for this slot (0 = full). */
  seatsLeft: number;
}

export interface StudioDay {
  /** ISO date, e.g. "2027-01-05". */
  date: string;
  dayOfMonth: number;
  weekday: Weekday;
  isOpen: boolean;
  /** Slots per workshop id (empty when closed). */
  slots: Record<string, StudioSlot[]>;
}

const WEEKDAYS: readonly Weekday[] = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** 1 January 2027 is a Friday. Weekday index (0 = Sunday) for a January 2027 day. */
function weekdayIndex(dayOfMonth: number): number {
  const JAN_1_2027_INDEX = 5; // Friday
  return (JAN_1_2027_INDEX + dayOfMonth - 1) % 7;
}

/** Deterministic seat count derived from day, workshop and slot positions. */
function seatsFor(dayOfMonth: number, workshopIndex: number, slotIndex: number, maxGuests: number): number {
  const seed = (dayOfMonth * 7 + workshopIndex * 13 + slotIndex * 5) % 11;
  // Roughly one in five slots is sold out.
  if (seed % 5 === 0) return 0;
  return Math.min(maxGuests, 1 + (seed % maxGuests));
}

function pad(value: number): string {
  return value.toString().padStart(2, "0");
}

function buildJanuary2027(): StudioDay[] {
  const days: StudioDay[] = [];
  for (let day = 1; day <= 31; day += 1) {
    const weekday = WEEKDAYS[weekdayIndex(day)];
    // Closed on Mondays and on New Year's Day.
    const isOpen = weekday !== "Mon" && day !== 1;
    const slots: Record<string, StudioSlot[]> = {};

    workshops.forEach((workshop, workshopIndex) => {
      if (!isOpen) {
        slots[workshop.id] = [];
        return;
      }
      // Evening tastings run Thursday to Saturday only.
      if (workshop.id === "evening-raw-materials-tasting" && !["Thu", "Fri", "Sat"].includes(weekday)) {
        slots[workshop.id] = [];
        return;
      }
      slots[workshop.id] = workshop.timeSlots.map((time, slotIndex) => ({
        time,
        seatsLeft: seatsFor(day, workshopIndex, slotIndex, workshop.maxGuests),
      }));
    });

    days.push({
      date: `${CALENDAR_YEAR}-${pad(CALENDAR_MONTH + 1)}-${pad(day)}`,
      dayOfMonth: day,
      weekday,
      isOpen,
      slots,
    });
  }
  return days;
}

export const studioCalendar: readonly StudioDay[] = buildJanuary2027();

export function getWorkshopById(id: string): Workshop | undefined {
  return workshops.find((workshop) => workshop.id === id);
}
