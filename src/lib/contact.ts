import { BRAND } from "@/data/site";

/**
 * The three booking paths, built once. Every page links to all three:
 * WhatsApp (a person, now), the planner (/customize) and the quote form
 * (/contact). WhatsApp opens with a first line already written, so the
 * conversation starts with context instead of "hi".
 */
export const WHATSAPP_NUMBER = BRAND.phoneHref.replace(/[^\d]/g, "");

export function whatsapp(text?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export const quoteHref = (trip?: string) => (trip ? `/contact?trip=${encodeURIComponent(trip)}` : "/contact");
