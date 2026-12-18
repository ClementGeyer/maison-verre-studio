"use client";

import Link from "next/link";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import ApothecaryBottleSvg, { glassTintForFamily, type GlassTint } from "@/components/ApothecaryBottleSvg";
import { MAX_QUANTITY, useAtelier, type BagItem, type CustomFormula } from "@/context/AtelierContext";
import { formatEuro, getFragranceById } from "@/data/fragrances";
import { getNoteById } from "@/data/notes";
import { getGlassOption, getStudioFamily } from "@/data/studio";
import styles from "./AtelierDrawer.module.css";

type Tab = "bag" | "formulas";

interface OrderConfirmation {
  reference: string;
  lines: { id: string; name: string; detail: string; quantity: number; lineTotal: number }[];
  itemCount: number;
  total: number;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** First simulated order reference; each further order in the session increments it. */
const FIRST_ORDER_NUMBER = 612;

/* ──────────────────────────────────────────────────────────
 * Display helpers
 * ────────────────────────────────────────────────────────── */

interface LineDisplay {
  name: string;
  detail: string;
  sub: string | null;
  glassTint: GlassTint;
  liquid: string;
}

function describeLine(item: BagItem): LineDisplay {
  if (item.kind === "signature") {
    const fragrance = getFragranceById(item.fragranceId);
    return {
      name: item.name,
      detail: `${item.catalogNumber} · ${fragrance?.concentration ?? "Eau de Parfum"} · ${item.size} ml`,
      sub: "Signature edition",
      glassTint: fragrance ? glassTintForFamily(fragrance.family) : "clear",
      liquid: fragrance?.liquidTint ?? "#E9E1CF",
    };
  }
  const { formula } = item;
  return {
    name: formula.name,
    detail: `Bespoke · ${getGlassOption(formula.glass).name} · ${item.size} ml`,
    sub: [formula.dedication ? `Label: “${formula.name} / ${formula.dedication}”` : `Label: “${formula.name}”`, formula.batchCode].join(
      " · ",
    ),
    glassTint: formula.glass,
    liquid: getStudioFamily(formula.family).liquid,
  };
}

function noteNames(ids: readonly string[]): string {
  return ids.map((id) => getNoteById(id)?.name ?? id).join(", ");
}

function MiniBottle({ glassTint, liquid, title }: { glassTint: GlassTint; liquid: string; title: string }) {
  return (
    <span className={styles.swatch} aria-hidden="true">
      <ApothecaryBottleSvg
        className={styles.swatchSvg}
        glassTint={glassTint}
        liquidColor={liquid}
        labelTitle={title}
        compact
        showArch={false}
      />
    </span>
  );
}

/* ──────────────────────────────────────────────────────────
 * Drawer
 * ────────────────────────────────────────────────────────── */

export default function AtelierDrawer() {
  const {
    bagItems,
    savedFormulas,
    itemCount,
    totalPrice,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeBagItem,
    addBagItem,
    removeFormula,
    clearBag,
  } = useAtelier();

  const [tab, setTab] = useState<Tab>("bag");
  const [order, setOrder] = useState<OrderConfirmation | null>(null);
  const [orderCount, setOrderCount] = useState(0);
  const [status, setStatus] = useState("");

  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({ bag: null, formulas: null });
  const uid = useId();
  const titleId = `${uid}-title`;

  // Every time the drawer opens, show the bag first.
  const [lastOpen, setLastOpen] = useState(isDrawerOpen);
  if (lastOpen !== isDrawerOpen) {
    setLastOpen(isDrawerOpen);
    // Reset on open (not on close) so the slide-out animation never flashes a different view.
    if (isDrawerOpen) {
      setTab("bag");
      setStatus("");
      setOrder(null);
    }
  }

  // Escape to close, focus management and page scroll lock.
  useEffect(() => {
    if (!isDrawerOpen) return;
    returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer();
      }
    };
    const frame = window.requestAnimationFrame(() => closeRef.current?.focus());
    const { overflow, paddingRight } = document.body.style;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      // Return focus to whatever opened the drawer, or to the header bag button.
      const target = returnFocusRef.current;
      const canReturn = target && target.isConnected && !target.closest("[inert]") && target !== document.body;
      const fallback = document.querySelector<HTMLElement>("[data-atelier-bag-trigger]");
      window.requestAnimationFrame(() => (canReturn ? target : fallback)?.focus());
    };
  }, [isDrawerOpen, closeDrawer]);

  const trapFocus = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || !panelRef.current) return;
    const nodes = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (node) => node.offsetParent !== null || node === document.activeElement,
    );
    if (nodes.length === 0) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const selectTab = (next: Tab, focus = false) => {
    setTab(next);
    setStatus("");
    if (focus) tabRefs.current[next]?.focus();
  };

  const onTabKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft" || event.key === "Home" || event.key === "End") {
      event.preventDefault();
      const next: Tab =
        event.key === "Home" ? "bag" : event.key === "End" ? "formulas" : tab === "bag" ? "formulas" : "bag";
      selectTab(next, true);
    }
  };

  const placeOrder = () => {
    if (bagItems.length === 0) return;
    const reference = `MV-ORDER-2027-${FIRST_ORDER_NUMBER + orderCount}`;
    setOrder({
      reference,
      itemCount,
      total: totalPrice,
      lines: bagItems.map((item) => {
        const display = describeLine(item);
        return {
          id: item.id,
          name: display.name,
          detail: display.detail,
          quantity: item.quantity,
          lineTotal: item.unitPrice * item.quantity,
        };
      }),
    });
    setOrderCount((count) => count + 1);
    clearBag();
    window.requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>("[data-order-heading]")?.focus());
  };

  const addFormulaToBag = (formula: CustomFormula) => {
    addBagItem({ kind: "custom", formula, size: formula.size, unitPrice: formula.price });
    setStatus(`“${formula.name}” · ${formula.size} ml added to your Atelier Bag.`);
  };

  const bagTabLabel = `Atelier Bag (${itemCount})`;
  const formulasTabLabel = `Saved Formulas (${savedFormulas.length})`;

  return (
    <div
      className={`${styles.root} ${isDrawerOpen ? styles.open : ""}`}
      aria-hidden={!isDrawerOpen}
      inert={!isDrawerOpen}
    >
      <div className={styles.backdrop} onClick={closeDrawer} aria-hidden="true" />
      <div
        ref={panelRef}
        id="atelier-drawer"
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={trapFocus}
      >
        <div className={styles.topBar}>
          <h2 id={titleId} className={styles.topLabel}>
            Your Atelier
          </h2>
          <button ref={closeRef} type="button" className={styles.close} onClick={closeDrawer} aria-label="Close Atelier Bag">
            <span aria-hidden="true" />
          </button>
        </div>

        <div className={styles.tabs} role="tablist" aria-label="Atelier Bag and Saved Formulas">
          {(
            [
              ["bag", bagTabLabel],
              ["formulas", formulasTabLabel],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              ref={(node) => {
                tabRefs.current[id] = node;
              }}
              type="button"
              role="tab"
              id={`${uid}-tab-${id}`}
              aria-selected={tab === id}
              aria-controls={`${uid}-panel-${id}`}
              tabIndex={tab === id ? 0 : -1}
              className={`${styles.tab} ${tab === id ? styles.tabActive : ""}`}
              onClick={() => selectTab(id)}
              onKeyDown={onTabKeyDown}
            >
              {label}
            </button>
          ))}
        </div>

        {/* ── Atelier Bag ─────────────────────────────── */}
        <div
          role="tabpanel"
          id={`${uid}-panel-bag`}
          aria-labelledby={`${uid}-tab-bag`}
          hidden={tab !== "bag"}
          className={styles.tabPanel}
        >
          {order ? (
            <OrderView order={order} onContinue={closeDrawer} />
          ) : bagItems.length === 0 ? (
            <EmptyState
              title="Your Atelier Bag is empty"
              body="Choose a signature edition from the collection, or compose a bespoke flacon in the scent studio."
              onNavigate={closeDrawer}
            />
          ) : (
            <>
              <div className={styles.scroll}>
                <ul className={styles.list}>
                  {bagItems.map((item) => {
                    const display = describeLine(item);
                    return (
                      <li key={item.id} className={styles.line}>
                        <MiniBottle glassTint={display.glassTint} liquid={display.liquid} title={display.name} />
                        <div className={styles.lineBody}>
                          <div className={styles.lineHead}>
                            <p className={styles.lineName}>{display.name}</p>
                            <p className={styles.linePrice}>{formatEuro(item.unitPrice * item.quantity)}</p>
                          </div>
                          <p className={styles.lineDetail}>{display.detail}</p>
                          {display.sub ? <p className={styles.lineSub}>{display.sub}</p> : null}
                          <div className={styles.lineActions}>
                            <div className={styles.stepper} role="group" aria-label={`Quantity of ${display.name}`}>
                              <button
                                type="button"
                                className={styles.stepButton}
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                disabled={item.quantity <= 1}
                                aria-label={`Decrease quantity of ${display.name}`}
                              >
                                −
                              </button>
                              <span className={styles.stepValue} aria-live="polite">
                                <span className="visually-hidden">Quantity </span>
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                className={styles.stepButton}
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                disabled={item.quantity >= MAX_QUANTITY}
                                aria-label={`Increase quantity of ${display.name}`}
                              >
                                +
                              </button>
                            </div>
                            <button
                              type="button"
                              className={styles.textButton}
                              onClick={() => removeBagItem(item.id)}
                              aria-label={`Remove ${display.name}, ${item.size} ml from your Atelier Bag`}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div className={styles.footer}>
                <div className={styles.totalRow} aria-live="polite">
                  <span className={styles.totalLabel}>
                    Subtotal · {itemCount} {itemCount === 1 ? "item" : "items"}
                  </span>
                  <span className={styles.totalValue}>{formatEuro(totalPrice)}</span>
                </div>
                <p className={styles.footerNote}>Complimentary atelier wrapping · Delivery calculated at checkout.</p>
                <button type="button" className={styles.primary} onClick={placeOrder}>
                  Place Simulated Order
                </button>
                <p className={styles.disclaimer}>Simulated atelier order — no payment is processed.</p>
              </div>
            </>
          )}
        </div>

        {/* ── Saved Formulas ──────────────────────────── */}
        <div
          role="tabpanel"
          id={`${uid}-panel-formulas`}
          aria-labelledby={`${uid}-tab-formulas`}
          hidden={tab !== "formulas"}
          className={styles.tabPanel}
        >
          {savedFormulas.length === 0 ? (
            <EmptyState
              title="No saved formulas yet"
              body="Compose a bespoke fragrance in the scent studio and save it here to revisit, refine or order later."
              onNavigate={closeDrawer}
              createFirst
            />
          ) : (
            <div className={styles.scroll}>
              <ul className={styles.list}>
                {savedFormulas.map((formula) => (
                  <li key={formula.id} className={styles.line}>
                    <MiniBottle
                      glassTint={formula.glass}
                      liquid={getStudioFamily(formula.family).liquid}
                      title={formula.name}
                    />
                    <div className={styles.lineBody}>
                      <div className={styles.lineHead}>
                        <p className={styles.lineName}>{formula.name}</p>
                        <p className={styles.linePrice}>{formatEuro(formula.price)}</p>
                      </div>
                      <p className={styles.lineDetail}>
                        {formula.family} · {getGlassOption(formula.glass).name} · {formula.size} ml
                      </p>
                      <p className={styles.lineSub}>
                        Label: “{formula.name}
                        {formula.dedication ? ` / ${formula.dedication}` : ""}” · {formula.labelDate}
                      </p>
                      <dl className={styles.pyramid}>
                        <div>
                          <dt>Top</dt>
                          <dd>{noteNames(formula.topNoteIds)}</dd>
                        </div>
                        <div>
                          <dt>Heart</dt>
                          <dd>{noteNames(formula.heartNoteIds)}</dd>
                        </div>
                        <div>
                          <dt>Base</dt>
                          <dd>{noteNames(formula.baseNoteIds)}</dd>
                        </div>
                      </dl>
                      <div className={styles.lineActions}>
                        <button
                          type="button"
                          className={styles.secondary}
                          onClick={() => addFormulaToBag(formula)}
                          aria-label={`Add ${formula.name}, ${formula.size} ml to your Atelier Bag`}
                        >
                          Add to Bag
                        </button>
                        <button
                          type="button"
                          className={styles.textButton}
                          onClick={() => removeFormula(formula.id)}
                          aria-label={`Remove saved formula ${formula.name}`}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <p className={styles.status} role="status">
          {status}
        </p>
      </div>
    </div>
  );
}

function EmptyState({
  title,
  body,
  onNavigate,
  createFirst = false,
}: {
  title: string;
  body: string;
  onNavigate: () => void;
  createFirst?: boolean;
}) {
  const collection = (
    <Link key="collection" href="/#collection" className={createFirst ? styles.secondary : styles.primary} onClick={onNavigate}>
      Explore the Collection
    </Link>
  );
  const create = (
    <Link key="create" href="/create/" className={createFirst ? styles.primary : styles.secondary} onClick={onNavigate}>
      Create a Scent
    </Link>
  );
  return (
    <div className={styles.empty}>
      <p className={styles.emptyMark} aria-hidden="true">
        MV
      </p>
      <h3 className={styles.emptyTitle}>{title}</h3>
      <p className={styles.emptyBody}>{body}</p>
      <div className={styles.emptyActions}>{createFirst ? [create, collection] : [collection, create]}</div>
    </div>
  );
}

function OrderView({ order, onContinue }: { order: OrderConfirmation; onContinue: () => void }) {
  return (
    <div className={styles.scroll}>
      <div className={styles.order}>
        <p className={styles.orderEyebrow}>Order received</p>
        <h3 className={styles.orderTitle} tabIndex={-1} data-order-heading>
          Merci — your atelier order is placed.
        </h3>
        <p className={styles.orderRef}>
          <span>Reference</span>
          <strong>{order.reference}</strong>
        </p>
        <ul className={styles.orderLines}>
          {order.lines.map((line) => (
            <li key={line.id}>
              <span>
                {line.name} <span className={styles.orderQty}>× {line.quantity}</span>
                <span className={styles.orderDetail}>{line.detail}</span>
              </span>
              <span>{formatEuro(line.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <div className={styles.totalRow}>
          <span className={styles.totalLabel}>
            Total · {order.itemCount} {order.itemCount === 1 ? "item" : "items"}
          </span>
          <span className={styles.totalValue}>{formatEuro(order.total)}</span>
        </div>
        <p className={styles.orderCopy}>
          Each flacon is filled, labelled and wrapped by hand in our Le Marais atelier. A confirmation would follow by
          email within the hour.
        </p>
        <p className={styles.disclaimer}>Simulated atelier order — no payment is processed.</p>
        <button type="button" className={styles.primary} onClick={onContinue}>
          Continue Browsing
        </button>
      </div>
    </div>
  );
}
