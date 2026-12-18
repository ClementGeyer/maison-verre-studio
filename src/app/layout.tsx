import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans, JetBrains_Mono } from "next/font/google";
import AtelierDrawer from "@/components/AtelierDrawer";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { AtelierProvider } from "@/context/AtelierContext";
import { openGraph, SITE_NAME, SITE_URL } from "@/lib/seo";
import "@/styles/globals.css";

const serif = Cormorant_Garamond({
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-serif",
});

const sans = DM_Sans({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

const mono = JetBrains_Mono({
  weight: ["400"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
});

const DESCRIPTION =
  "Maison Verre is a private scent atelier in Le Marais, Paris — six signature eaux de parfum and extraits, bespoke formulas composed by hand, and intimate perfumery workshops.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Maison Verre — Private Scent Atelier, Le Marais",
    template: "%s — Maison Verre",
  },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "Maison Verre",
    "perfumery",
    "niche perfume",
    "bespoke fragrance",
    "scent atelier",
    "Le Marais",
    "Grasse",
    "perfume workshop Paris",
  ],
  authors: [{ name: "Maison Verre" }],
  creator: "Maison Verre",
  alternates: { canonical: "/" },
  openGraph: openGraph({
    url: "/",
    title: "Maison Verre — Private Scent Atelier, Le Marais",
    description: DESCRIPTION,
  }),
  twitter: {
    card: "summary",
    title: "Maison Verre — Private Scent Atelier, Le Marais",
    description: DESCRIPTION,
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#F6F2EB",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <AtelierProvider>
          <Header />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <Footer />
          <AtelierDrawer />
        </AtelierProvider>
      </body>
    </html>
  );
}
