/**
 * Prices are stored as an amount in a currency and shown through one
 * formatter, so adding a currency later is a data change, not a code change:
 * add its rate (or a stored amount) and the display follows.
 */
export type Currency = "USD" | "EUR" | "GBP" | "AUD";
export type Price = { amount: number; currency: Currency; basis: "per person" };

const LOCALE: Record<Currency, string> = { USD: "en-US", EUR: "en-IE", GBP: "en-GB", AUD: "en-AU" };

export function money(amount: number, currency: Currency = "USD"): string {
  return new Intl.NumberFormat(LOCALE[currency], { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
}

/** "From $1,523 per person" */
export const fromPrice = (p: Price) => `From ${money(p.amount, p.currency)} ${p.basis}`;
