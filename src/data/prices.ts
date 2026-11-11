/**
 * Proposed prices for the site's own 22 city tours, per person in US dollars,
 * for the client to confirm or change (session 2, 2026-11-11). The Grand
 * Traverse keeps its own price in grand-traverse.ts.
 *
 * Basis: the new journeys imported this session, all private with a
 * driver-guide, run from about $140 to $210 a day (Todra and the Dunes, 3 days
 * $409; Two Nights in Erg Chebbi, 4 days $685; A Week in the Deep South,
 * 7 days $1,266; The Imperial Cities and the Middle Atlas, 8 days $1,683;
 * Twenty Days, $4,126). The city tours include half board, a desert camp and
 * a camel ride, so they sit in the middle of that range:
 *   - about $165 a day for the 3- to 6-day desert loops,
 *   - about $180 a day for 8 days, $175 a day for 10 days and more,
 *   - plus about $50 where the tour ends in another city (the driver's return).
 * Rounded to the nearest $5.
 */
export const CITY_TOUR_PRICES: Record<string, number> = {
  "marrakech-3-days-desert": 495,
  "marrakech-3-days-fes": 545,
  "fes-3-days-merzouga": 495,
  "fes-3-days-desert": 545,
  "marrakech-4-days": 665,
  "fes-4-days-desert": 665,
  "fes-4-days-marrakech": 715,
  "marrakech-5-days": 825,
  "marrakech-6-days": 990,
  "casablanca-6-days": 1040,
  "fes-6-days": 1040,
  "marrakech-8-days": 1490,
  "casablanca-8-days": 1490,
  "tangier-8-days": 1490,
  "marrakech-10-days": 1750,
  "fes-10-days": 1750,
  "casablanca-10-days": 1800,
  "tangier-10-days": 1800,
  "casablanca-12-days": 2150,
  "tangier-12-days": 2100,
  "tangier-14-days": 2500,
  "casablanca-15-days": 2625,
};
