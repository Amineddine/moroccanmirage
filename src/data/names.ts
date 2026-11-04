/**
 * The name each trip goes by on its sign.
 *
 * The catalogue titles ("10 Days Morocco Tours from Marrakech") stay exactly as
 * they are for search — they remain the page <title> and the first half of the
 * H1. What a reader sees in giant letters is this: a short, true description of
 * where the route goes, written from each itinerary's own day-by-day. No two
 * trips from the same city share a name.
 *
 * Improvised copy, written 2026-11-04 from the itinerary data. Client to approve.
 */
export const TRIP_NAMES: Record<string, string> = {
  "marrakech-3-days-desert": "To the dunes and back",
  "marrakech-3-days-fes": "Across the desert to Fes",
  "marrakech-4-days": "The dunes and the Draa",
  "marrakech-5-days": "Into the deep desert",
  "marrakech-6-days": "The Sahara and Fes",
  "marrakech-8-days": "By the dunes to Casablanca",
  "marrakech-10-days": "The great loop",
  "casablanca-15-days": "The whole country",
  "casablanca-6-days": "Fes, the Sahara, Marrakech",
  "casablanca-8-days": "The blue town and the dunes",
  "casablanca-10-days": "Two nights in the Sahara",
  "casablanca-12-days": "The Sahara and the Atlantic",
  "tangier-8-days": "Down the country to Marrakech",
  "tangier-10-days": "A day in blue, a day in the dunes",
  "tangier-14-days": "End to end, by the sea",
  "tangier-12-days": "Round the country and home",
  "fes-4-days-desert": "To the dunes and Midelt",
  "fes-10-days": "The great southern loop",
  "fes-6-days": "The dunes and the kasbahs",
  "fes-3-days-merzouga": "Erg Chebbi and back",
  "fes-3-days-desert": "Through the desert to Marrakech",
  "fes-4-days-marrakech": "To Marrakech, with a desert day",
  "grand-traverse": "The Grand Traverse",
};

export const tripName = (id: string, fallback: string) => TRIP_NAMES[id] ?? fallback;
