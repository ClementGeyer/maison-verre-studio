"use client";

import { useId, useRef, useState, type FormEvent, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { formatEuro } from "@/data/fragrances";
import {
  CALENDAR_COLUMNS,
  CALENDAR_LEADING_BLANKS,
  CALENDAR_MONTH_LABEL,
  MAX_PARTY_SIZE,
  STUDIO_ADDRESS,
  WORKSHOP_ADD_ONS,
  formatStudioDate,
  getStudioDay,
  getWorkshopById,
  isDayBookable,
  studioCalendar,
  workshops,
  type StudioDay,
  type StudioSlot,
  type Workshop,
} from "@/data/workshops";
import styles from "./WorkshopBooking.module.css";

/* ──────────────────────────────────────────────────────────
 * Pure helpers
 * ────────────────────────────────────────────────────────── */

/** First simulated reservation reference; each further booking in the session increments it. */
const FIRST_BOOKING_NUMBER = 418;
const NOTES_MAX = 280;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface LineItem {
  id: string;
  label: string;
  detail: string;
  amount: number;
}

function buildLineItems(workshop: Workshop | undefined, party: number, addOnIds: readonly string[]): LineItem[] {
  if (!workshop) return [];
  const guests = `${party} ${party === 1 ? "guest" : "guests"}`;
  const items: LineItem[] = [
    {
      id: workshop.id,
      label: workshop.title,
      detail: `${formatEuro(workshop.pricePerGuest)} × ${guests}`,
      amount: workshop.pricePerGuest * party,
    },
  ];
  for (const addOn of WORKSHOP_ADD_ONS) {
    if (!addOnIds.includes(addOn.id)) continue;
    items.push({
      id: addOn.id,
      label: addOn.name,
      detail: `${formatEuro(addOn.pricePerGuest)} × ${guests}`,
      amount: addOn.pricePerGuest * party,
    });
  }
  return items;
}

function findSlot(day: StudioDay | undefined, workshopId: string, time: string | null): StudioSlot | undefined {
  if (!day || !time) return undefined;
  return day.slots[workshopId]?.find((slot) => slot.time === time);
}

function spotsLabel(seats: number): string {
  if (seats <= 0) return "Full";
  return `${seats} ${seats === 1 ? "spot" : "spots"} left`;
}

interface FieldErrors {
  name?: string;
  email?: string;
}

function validate(name: string, email: string): FieldErrors {
  const errors: FieldErrors = {};
  if (name.trim().length === 0) errors.name = "Please enter the name for the reservation.";
  else if (name.trim().length < 2) errors.name = "Please enter at least two characters.";
  if (email.trim().length === 0) errors.email = "Please enter an email address for your confirmation.";
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = "Please enter a valid email address, e.g. name@example.com.";
  return errors;
}

interface ConfirmedBooking {
  reference: string;
  workshop: Workshop;
  dateLabel: string;
  time: string;
  party: number;
  lineItems: LineItem[];
  total: number;
  name: string;
  email: string;
  notes: string;
}

/* ──────────────────────────────────────────────────────────
 * Component
 * ────────────────────────────────────────────────────────── */

const DEFAULT_WORKSHOP_ID = workshops[0].id;

export default function WorkshopBooking() {
  const uid = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const dayRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const dateSectionRef = useRef<HTMLElement>(null);

  const [workshopId, setWorkshopId] = useState<string>(DEFAULT_WORKSHOP_ID);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [focusDay, setFocusDay] = useState<number | null>(null);
  const [party, setParty] = useState(1);
  const [addOnIds, setAddOnIds] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [touched, setTouched] = useState<{ name: boolean; email: boolean }>({ name: false, email: false });
  const [attempted, setAttempted] = useState(false);
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null);
  const [bookingCount, setBookingCount] = useState(0);

  const workshop = getWorkshopById(workshopId) ?? workshops[0];
  const day = date ? getStudioDay(date) : undefined;
  const slots = day?.slots[workshop.id] ?? [];
  const slot = findSlot(day, workshop.id, time);
  const partyCap = slot ? Math.min(MAX_PARTY_SIZE, slot.seatsLeft) : MAX_PARTY_SIZE;
  const lineItems = buildLineItems(workshop, party, addOnIds);
  const total = lineItems.reduce((sum, item) => sum + item.amount, 0);
  const errors = validate(name, email);
  const showNameError = Boolean(errors.name) && (touched.name || attempted);
  const showEmailError = Boolean(errors.email) && (touched.email || attempted);
  const scheduleMissing = !slot || slot.seatsLeft <= 0;

  const bookableDays = studioCalendar.filter((entry) => isDayBookable(entry, workshop.id));
  const tabbableDay = (() => {
    const preferred = focusDay ?? day?.dayOfMonth ?? null;
    if (preferred !== null && bookableDays.some((entry) => entry.dayOfMonth === preferred)) return preferred;
    return bookableDays[0]?.dayOfMonth ?? null;
  })();

  /* ── Selection handlers ─────────────────────────── */

  const selectWorkshop = (id: string) => {
    setWorkshopId(id);
    // Keep the chosen date / time only if they remain bookable for the new atelier.
    if (day && !isDayBookable(day, id)) {
      setDate(null);
      setTime(null);
      return;
    }
    const nextSlot = findSlot(day, id, time);
    if (!nextSlot || nextSlot.seatsLeft <= 0) {
      setTime(null);
      return;
    }
    setParty((current) => Math.min(current, nextSlot.seatsLeft, MAX_PARTY_SIZE));
  };

  const selectDate = (entry: StudioDay) => {
    setDate(entry.date);
    setFocusDay(entry.dayOfMonth);
    if (entry.date !== date) setTime(null);
  };

  const selectTime = (option: StudioSlot) => {
    if (option.seatsLeft <= 0) return;
    setTime(option.time);
    setParty((current) => Math.min(current, option.seatsLeft, MAX_PARTY_SIZE));
  };

  const onCalendarKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, current: number) => {
    const deltas: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    let target: number | undefined;
    if (event.key in deltas) {
      const delta = deltas[event.key];
      for (let candidate = current + delta; candidate >= 1 && candidate <= 31; candidate += delta) {
        if (bookableDays.some((entry) => entry.dayOfMonth === candidate)) {
          target = candidate;
          break;
        }
      }
    } else if (event.key === "Home") {
      target = bookableDays[0]?.dayOfMonth;
    } else if (event.key === "End") {
      target = bookableDays[bookableDays.length - 1]?.dayOfMonth;
    } else {
      return;
    }
    event.preventDefault();
    if (target === undefined) return;
    setFocusDay(target);
    dayRefs.current.get(target)?.focus();
  };

  const toggleAddOn = (id: string) => {
    setAddOnIds((current) => (current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]));
  };

  /* ── Submit / reset ─────────────────────────────── */

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAttempted(true);
    if (scheduleMissing || !day || !slot) {
      dateSectionRef.current?.scrollIntoView({ block: "start" });
      const first = tabbableDay !== null ? dayRefs.current.get(tabbableDay) : undefined;
      first?.focus({ preventScroll: true });
      return;
    }
    if (errors.name) {
      nameRef.current?.focus();
      return;
    }
    if (errors.email) {
      emailRef.current?.focus();
      return;
    }
    setConfirmed({
      reference: `MV-ATELIER-2027-${FIRST_BOOKING_NUMBER + bookingCount}`,
      workshop,
      dateLabel: formatStudioDate(day),
      time: slot.time,
      party,
      lineItems,
      total,
      name: name.trim(),
      email: email.trim(),
      notes: notes.trim(),
    });
    setBookingCount((count) => count + 1);
    window.requestAnimationFrame(() => {
      rootRef.current?.scrollIntoView({ block: "start" });
      rootRef.current?.querySelector<HTMLElement>("[data-confirmation-heading]")?.focus({ preventScroll: true });
    });
  };

  const reset = () => {
    setWorkshopId(DEFAULT_WORKSHOP_ID);
    setDate(null);
    setTime(null);
    setFocusDay(null);
    setParty(1);
    setAddOnIds([]);
    setName("");
    setEmail("");
    setNotes("");
    setTouched({ name: false, email: false });
    setAttempted(false);
    setConfirmed(null);
    window.requestAnimationFrame(() => {
      rootRef.current?.scrollIntoView({ block: "start" });
      rootRef.current?.querySelector<HTMLElement>("[data-booking-heading]")?.focus({ preventScroll: true });
    });
  };

  /* ── Confirmation view ──────────────────────────── */

  if (confirmed) {
    return (
      <div ref={rootRef} className={styles.root}>
        <Confirmation booking={confirmed} onReset={reset} />
      </div>
    );
  }

  /* ── Booking flow ───────────────────────────────── */

  const partyHelper = slot
    ? slot.seatsLeft < MAX_PARTY_SIZE
      ? `Only ${spotsLabel(slot.seatsLeft)} at ${slot.time} — party size is capped at ${partyCap}.`
      : `Up to ${MAX_PARTY_SIZE} guests per booking.`
    : `Up to ${MAX_PARTY_SIZE} guests per booking — choose a time to see remaining spots.`;

  return (
    <div ref={rootRef} className={styles.root}>
      <div className={styles.layout}>
        <form id={`${uid}-form`} className={styles.flow} onSubmit={handleSubmit} noValidate aria-labelledby={`${uid}-title`}>
          <h2 id={`${uid}-title`} className="visually-hidden" tabIndex={-1} data-booking-heading>
            Book a Le Marais atelier session
          </h2>

          {/* ── 1. Workshop ─────────────────────── */}
          <fieldset className={styles.section}>
            <legend className={styles.legend}>
              <span className={styles.stepNo}>01</span>
              Select Workshop
            </legend>
            <div className={styles.cards}>
              {workshops.map((option) => {
                const selected = option.id === workshop.id;
                return (
                  <label key={option.id} className={`${styles.card} ${selected ? styles.cardActive : ""}`}>
                    <input
                      type="radio"
                      name={`${uid}-workshop`}
                      value={option.id}
                      checked={selected}
                      onChange={() => selectWorkshop(option.id)}
                      className={styles.radio}
                    />
                    <span className={styles.cardMeta}>
                      {option.durationLabel} · {formatEuro(option.pricePerGuest)} / guest
                    </span>
                    <span className={styles.cardTitle}>{option.title}</span>
                    <span className={styles.cardHighlight}>{option.highlight}</span>
                    <span className={styles.cardSummary}>{option.summary}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* ── 2. Date & time ──────────────────── */}
          <section ref={dateSectionRef} className={styles.section} aria-labelledby={`${uid}-date`}>
            <h3 id={`${uid}-date`} className={styles.legend}>
              <span className={styles.stepNo}>02</span>
              Choose a Date &amp; Time
            </h3>

            <div className={styles.calendar}>
              <div className={styles.calendarHead}>
                <p className={styles.month} id={`${uid}-month`}>
                  {CALENDAR_MONTH_LABEL}
                </p>
                <ul className={styles.legendList} aria-label="Calendar key">
                  <li>
                    <span className={`${styles.key} ${styles.keyOpen}`} aria-hidden="true" />
                    Available
                  </li>
                  <li>
                    <span className={`${styles.key} ${styles.keyFull}`} aria-hidden="true" />
                    Full
                  </li>
                  <li>
                    <span className={`${styles.key} ${styles.keyClosed}`} aria-hidden="true" />
                    Closed
                  </li>
                </ul>
              </div>
              <p className={styles.calendarHint} id={`${uid}-calhint`}>
                Studio open Tuesday to Sunday · closed Mondays. Use arrow keys to move between available dates.
              </p>
              <div className={styles.weekdays} aria-hidden="true">
                {CALENDAR_COLUMNS.map((weekday) => (
                  <span key={weekday}>{weekday}</span>
                ))}
              </div>
              <div
                className={styles.days}
                role="group"
                aria-labelledby={`${uid}-month`}
                aria-describedby={`${uid}-calhint`}
              >
                {Array.from({ length: CALENDAR_LEADING_BLANKS }, (_, index) => (
                  <span key={`blank-${index}`} className={styles.blank} aria-hidden="true" />
                ))}
                {studioCalendar.map((entry) => {
                  const bookable = isDayBookable(entry, workshop.id);
                  const selected = entry.date === date;
                  const state = entry.status === "closed" ? "closed" : bookable ? "open" : "full";
                  const caption = state === "closed" ? "Closed" : state === "full" ? "Full" : "";
                  return (
                    <button
                      key={entry.date}
                      ref={(node) => {
                        if (node) dayRefs.current.set(entry.dayOfMonth, node);
                        else dayRefs.current.delete(entry.dayOfMonth);
                      }}
                      type="button"
                      className={`${styles.day} ${styles[`day_${state}`]} ${selected ? styles.daySelected : ""}`}
                      disabled={!bookable}
                      aria-pressed={bookable ? selected : undefined}
                      aria-label={`${formatStudioDate(entry)}${
                        state === "closed" ? ", studio closed" : state === "full" ? ", fully booked" : ", available"
                      }`}
                      tabIndex={bookable && entry.dayOfMonth === tabbableDay ? 0 : -1}
                      onClick={() => selectDate(entry)}
                      onKeyDown={(event) => onCalendarKeyDown(event, entry.dayOfMonth)}
                      onFocus={() => setFocusDay(entry.dayOfMonth)}
                    >
                      <span className={styles.dayNumber}>{entry.dayOfMonth}</span>
                      {caption ? <span className={styles.dayCaption}>{caption}</span> : null}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={styles.slots} aria-live="polite">
              {day ? (
                <>
                  <p className={styles.slotsTitle}>{formatStudioDate(day)}</p>
                  <div className={styles.slotGrid} role="group" aria-label={`Start times on ${formatStudioDate(day)}`}>
                    {slots.map((option) => {
                      const full = option.seatsLeft <= 0;
                      const selected = option.time === time;
                      return (
                        <button
                          key={option.time}
                          type="button"
                          className={`${styles.slot} ${selected ? styles.slotSelected : ""}`}
                          disabled={full}
                          aria-pressed={full ? undefined : selected}
                          aria-label={`${option.time}, ${spotsLabel(option.seatsLeft)}`}
                          onClick={() => selectTime(option)}
                        >
                          <span className={styles.slotTime}>{option.time}</span>
                          <span className={styles.slotSeats}>{spotsLabel(option.seatsLeft)}</span>
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                <p className={styles.slotsEmpty}>Select an available date to see start times.</p>
              )}
            </div>
            {attempted && scheduleMissing ? (
              <p className={styles.error} role="alert">
                {day ? "Please choose a start time." : "Please choose a date and start time."}
              </p>
            ) : null}
          </section>

          {/* ── 3. Party & add-ons ──────────────── */}
          <section className={styles.section} aria-labelledby={`${uid}-party`}>
            <h3 id={`${uid}-party`} className={styles.legend}>
              <span className={styles.stepNo}>03</span>
              Party Size &amp; Add-Ons
            </h3>

            <div className={styles.partyRow}>
              <div>
                <p className={styles.fieldLabel} id={`${uid}-guests`}>
                  Guests
                </p>
                <p className={styles.helper} id={`${uid}-guests-help`}>
                  {partyHelper}
                </p>
              </div>
              <div
                className={styles.stepper}
                role="group"
                aria-labelledby={`${uid}-guests`}
                aria-describedby={`${uid}-guests-help`}
              >
                <button
                  type="button"
                  className={styles.stepButton}
                  onClick={() => setParty((current) => Math.max(1, current - 1))}
                  disabled={party <= 1}
                  aria-label="Remove a guest"
                >
                  −
                </button>
                <output className={styles.stepValue} aria-live="polite">
                  {party}
                  <span className="visually-hidden"> {party === 1 ? "guest" : "guests"}</span>
                </output>
                <button
                  type="button"
                  className={styles.stepButton}
                  onClick={() => setParty((current) => Math.min(partyCap, current + 1))}
                  disabled={party >= partyCap}
                  aria-label="Add a guest"
                >
                  +
                </button>
              </div>
            </div>

            <fieldset className={styles.addOns}>
              <legend className={styles.fieldLabel}>Optional add-ons · per guest</legend>
              {WORKSHOP_ADD_ONS.map((addOn) => {
                const checked = addOnIds.includes(addOn.id);
                return (
                  <label key={addOn.id} className={`${styles.addOn} ${checked ? styles.addOnActive : ""}`}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAddOn(addOn.id)}
                      className={styles.checkbox}
                    />
                    <span className={styles.addOnText}>
                      <span className={styles.addOnName}>{addOn.name}</span>
                      <span className={styles.addOnDesc}>{addOn.description}</span>
                    </span>
                    <span className={styles.addOnPrice}>+{formatEuro(addOn.pricePerGuest)} / guest</span>
                  </label>
                );
              })}
            </fieldset>
          </section>

          {/* ── 4. Guest details ────────────────── */}
          <section className={styles.section} aria-labelledby={`${uid}-details`}>
            <h3 id={`${uid}-details`} className={styles.legend}>
              <span className={styles.stepNo}>04</span>
              Guest Details
            </h3>

            <div className={styles.fields}>
              <div className={styles.field}>
                <label htmlFor={`${uid}-name`} className={styles.fieldLabel}>
                  Full name
                </label>
                <input
                  ref={nameRef}
                  id={`${uid}-name`}
                  type="text"
                  autoComplete="name"
                  className={styles.input}
                  value={name}
                  maxLength={80}
                  onChange={(event) => setName(event.target.value)}
                  onBlur={() => setTouched((current) => ({ ...current, name: true }))}
                  aria-invalid={showNameError}
                  aria-describedby={showNameError ? `${uid}-name-error` : undefined}
                  required
                />
                {showNameError ? (
                  <p id={`${uid}-name-error`} className={styles.error}>
                    {errors.name}
                  </p>
                ) : null}
              </div>

              <div className={styles.field}>
                <label htmlFor={`${uid}-email`} className={styles.fieldLabel}>
                  Email address
                </label>
                <input
                  ref={emailRef}
                  id={`${uid}-email`}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  className={styles.input}
                  value={email}
                  maxLength={120}
                  onChange={(event) => setEmail(event.target.value)}
                  onBlur={() => setTouched((current) => ({ ...current, email: true }))}
                  aria-invalid={showEmailError}
                  aria-describedby={showEmailError ? `${uid}-email-error` : undefined}
                  required
                />
                {showEmailError ? (
                  <p id={`${uid}-email-error`} className={styles.error}>
                    {errors.email}
                  </p>
                ) : null}
              </div>

              <div className={styles.field}>
                <label htmlFor={`${uid}-notes`} className={styles.fieldLabel}>
                  Notes <span className={styles.optional}>(optional)</span>
                </label>
                <textarea
                  id={`${uid}-notes`}
                  className={`${styles.input} ${styles.textarea}`}
                  value={notes}
                  rows={3}
                  maxLength={NOTES_MAX}
                  placeholder="Allergies, sensitivities or a special occasion"
                  onChange={(event) => setNotes(event.target.value)}
                  aria-describedby={`${uid}-notes-count`}
                />
                <p id={`${uid}-notes-count`} className={styles.counter}>
                  {notes.length}/{NOTES_MAX}
                </p>
              </div>
            </div>

            <button type="submit" className={styles.submit}>
              Confirm Reservation
              <span className={styles.submitPrice}>{formatEuro(total)}</span>
            </button>
            <p className={styles.disclaimer}>Simulated studio reservation — no payment is processed.</p>
          </section>
        </form>

        {/* ── Live summary ─────────────────────────── */}
        <aside className={styles.summary} aria-labelledby={`${uid}-summary`}>
          <div className={styles.summaryCard}>
            <p className={styles.summaryEyebrow}>Live Booking Summary</p>
            <h3 id={`${uid}-summary`} className={styles.summaryTitle}>
              {workshop.title}
            </h3>
            <p className={styles.summaryMeta}>
              {workshop.durationLabel} · {formatEuro(workshop.pricePerGuest)} / guest
            </p>

            <dl className={styles.summaryList}>
              <div>
                <dt>Date</dt>
                <dd>{day ? formatStudioDate(day) : <span className={styles.pending}>Not yet chosen</span>}</dd>
              </div>
              <div>
                <dt>Time</dt>
                <dd>
                  {slot ? (
                    `${slot.time} · ${workshop.durationLabel}`
                  ) : (
                    <span className={styles.pending}>Not yet chosen</span>
                  )}
                </dd>
              </div>
              <div>
                <dt>Guests</dt>
                <dd>
                  {party} {party === 1 ? "guest" : "guests"}
                </dd>
              </div>
              <div>
                <dt>Studio</dt>
                <dd>
                  {STUDIO_ADDRESS.street}, {STUDIO_ADDRESS.city}
                </dd>
              </div>
            </dl>

            <ul className={styles.lineItems} aria-label="Price breakdown">
              {lineItems.map((item) => (
                <li key={item.id}>
                  <span>
                    {item.label}
                    <span className={styles.lineDetail}>{item.detail}</span>
                  </span>
                  <span>{formatEuro(item.amount)}</span>
                </li>
              ))}
            </ul>

            <div className={styles.totalRow} aria-live="polite">
              <span className={styles.totalLabel}>Total</span>
              <span className={styles.totalValue}>{formatEuro(total)}</span>
            </div>
            <p className={styles.summaryNote}>Payable at the studio · free rescheduling up to 48 hours before.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────
 * Confirmation
 * ────────────────────────────────────────────────────────── */

function Confirmation({ booking, onReset }: { booking: ConfirmedBooking; onReset: () => void }) {
  return (
    <section className={styles.confirmation} aria-labelledby="booking-confirmation-heading">
      <p className={styles.summaryEyebrow}>Reservation confirmed</p>
      <h2
        id="booking-confirmation-heading"
        className={styles.confirmationTitle}
        tabIndex={-1}
        data-confirmation-heading
      >
        Merci, {booking.name.split(/\s+/)[0]} — we&rsquo;ll see you at the atelier.
      </h2>

      <p className={styles.reference}>
        <span>Reference</span>
        <strong>{booking.reference}</strong>
      </p>

      <div className={styles.confirmationGrid}>
        <dl className={styles.summaryList}>
          <div>
            <dt>Workshop</dt>
            <dd>{booking.workshop.title}</dd>
          </div>
          <div>
            <dt>Date</dt>
            <dd>{booking.dateLabel}</dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd>
              {booking.time} · {booking.workshop.durationLabel}
            </dd>
          </div>
          <div>
            <dt>Guests</dt>
            <dd>
              {booking.party} {booking.party === 1 ? "guest" : "guests"}
            </dd>
          </div>
          <div>
            <dt>Name</dt>
            <dd>{booking.name}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{booking.email}</dd>
          </div>
          {booking.notes ? (
            <div>
              <dt>Notes</dt>
              <dd>{booking.notes}</dd>
            </div>
          ) : null}
        </dl>

        <div>
          <ul className={styles.lineItems} aria-label="Itemised summary">
            {booking.lineItems.map((item) => (
              <li key={item.id}>
                <span>
                  {item.label}
                  <span className={styles.lineDetail}>{item.detail}</span>
                </span>
                <span>{formatEuro(item.amount)}</span>
              </li>
            ))}
          </ul>
          <div className={styles.totalRow}>
            <span className={styles.totalLabel}>Total</span>
            <span className={styles.totalValue}>{formatEuro(booking.total)}</span>
          </div>

          <address className={styles.address}>
            <span className={styles.fieldLabel}>Where to find us</span>
            {STUDIO_ADDRESS.name}
            <br />
            {STUDIO_ADDRESS.street}
            <br />
            {STUDIO_ADDRESS.city}
          </address>
        </div>
      </div>

      <p className={styles.disclaimer}>Simulated studio reservation — no payment is processed.</p>
      <button type="button" className={styles.submit} onClick={onReset}>
        Book Another Session
      </button>
    </section>
  );
}

