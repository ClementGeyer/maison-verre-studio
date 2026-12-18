"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { useAtelier } from "@/context/AtelierContext";
import styles from "./Header.module.css";

interface NavItem {
  label: string;
  href: string;
  /** Returns true when the current pathname belongs to this section. */
  isActive: (pathname: string) => boolean;
}

const NAV_ITEMS: readonly NavItem[] = [
  { label: "Collection", href: "/#collection", isActive: (path) => path === "/" },
  { label: "Create a Scent", href: "/create/", isActive: (path) => path.startsWith("/create") },
  { label: "Workshops", href: "/workshops/", isActive: (path) => path.startsWith("/workshops") },
];

function normalisePath(pathname: string | null): string {
  if (!pathname || pathname === "/") return "/";
  return pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

export default function Header() {
  const pathname = normalisePath(usePathname());
  const { itemCount, openDrawer, isDrawerOpen } = useAtelier();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuId = useId();

  // Close the mobile menu on Escape and whenever the viewport grows past the breakpoint.
  useEffect(() => {
    if (!isMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 768px)");
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setIsMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onChange);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onChange);
    };
  }, [isMenuOpen]);

  const closeMenu = () => setIsMenuOpen(false);

  const handleBagClick = () => {
    setIsMenuOpen(false);
    openDrawer();
  };

  const bagLabel = `Atelier Bag, ${itemCount} ${itemCount === 1 ? "item" : "items"}`;

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.wordmark} onClick={closeMenu} aria-label="Maison Verre — home">
          MAISON VERRE
        </Link>

        <nav className={styles.nav} aria-label="Primary">
          <ul className={styles.navList}>
            {NAV_ITEMS.map((item) => {
              const active = item.isActive(pathname);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`${styles.navLink} ${active ? styles.navLinkActive : ""}`}
                    aria-current={active ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.bagTrigger}
            onClick={handleBagClick}
            aria-label={bagLabel}
            aria-haspopup="dialog"
            aria-expanded={isDrawerOpen}
            aria-controls="atelier-drawer"
            data-atelier-bag-trigger
          >
            <span className={styles.bagWord}>Atelier </span>Bag
            <span className={styles.bagCount}>({itemCount})</span>
          </button>
          <Link href="/workshops/" className={styles.bookButton}>
            Book an Atelier
          </Link>
          <button
            type="button"
            className={styles.menuToggle}
            aria-expanded={isMenuOpen}
            aria-controls={menuId}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            <span className={`${styles.menuIcon} ${isMenuOpen ? styles.menuIconOpen : ""}`} aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>
      </div>

      <div
        id={menuId}
        className={`${styles.mobileMenu} ${isMenuOpen ? styles.mobileMenuOpen : ""}`}
        hidden={!isMenuOpen}
      >
        <nav aria-label="Mobile">
          <ul className={styles.mobileList}>
            {NAV_ITEMS.map((item) => {
              const active = item.isActive(pathname);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`${styles.mobileLink} ${active ? styles.mobileLinkActive : ""}`}
                    aria-current={active ? "page" : undefined}
                    onClick={closeMenu}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <Link href="/workshops/" className={styles.mobileBook} onClick={closeMenu}>
          Book an Atelier
        </Link>
      </div>
    </header>
  );
}
