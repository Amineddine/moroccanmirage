import localFont from "next/font/local";

/**
 * Lime type: one family in two cuts, upright only. No italic files exist in
 * this project, and `font-synthesis: none` in globals.css stops the browser
 * from faking one.
 *
 *  - Ysabeau (variable 200–700): titles, set light and large.
 *  - Ysabeau Office (variable 300–700): everything people read and press.
 *    Lining and tabular figures for data; Ysabeau's old-style figures stay in
 *    running display text.
 *
 * Christian Thalmann, SIL Open Font License, self-hosted (Latin subset).
 * next/font preloads both and generates size-adjusted fallbacks, so the swap
 * from the fallback face does not shift the layout.
 */
export const display = localFont({
  src: "../fonts/ysabeau-var.woff2",
  weight: "200 700",
  style: "normal",
  display: "swap",
  variable: "--font-display",
  adjustFontFallback: "Times New Roman",
  fallback: ["Optima", "Candara", "Segoe UI", "sans-serif"],
});

export const text = localFont({
  src: "../fonts/ysabeau-office-var.woff2",
  weight: "300 700",
  style: "normal",
  display: "swap",
  variable: "--font-text",
  adjustFontFallback: "Arial",
  fallback: ["Optima", "Candara", "Segoe UI", "sans-serif"],
});
