import localFont from "next/font/local";

/**
 * Full Sun type: two families, upright only. No italic files exist in this
 * project, and `font-synthesis: none` in globals.css stops the browser from
 * faking one.
 *
 *  - Big Shoulders Display 900: one giant word per screen, always capitals.
 *  - Schibsted Grotesk 400–800: everything people read and press.
 *
 * Both are SIL Open Font License, self-hosted (Latin subset). next/font
 * preloads them and generates size-adjusted fallbacks, so the swap from the
 * fallback face does not shift the layout.
 */
export const display = localFont({
  src: "../fonts/big-shoulders-display-900.woff2",
  weight: "900",
  style: "normal",
  display: "swap",
  variable: "--font-display",
  adjustFontFallback: "Arial",
  fallback: ["Impact", "Arial Narrow", "Arial", "sans-serif"],
});

export const text = localFont({
  src: "../fonts/schibsted-grotesk-var.woff2",
  weight: "400 800",
  style: "normal",
  display: "swap",
  variable: "--font-text",
  adjustFontFallback: "Arial",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});
