/**
 * Routes — every itinerary as an ordered line of places, for the maps.
 *
 * Derived, never written: the same place rules the catalogue uses resolve each
 * day to where it ends, and the places a day passes through (Tizi n'Tichka on the
 * way to Aït Ben Haddou, the Todra on the way to the dunes) are slotted in between,
 * ordered by how far along that day's leg they sit.
 *
 * A waypoint is only drawn if it genuinely lies between the two ends of the day —
 * inside the leg and close to it. A highlight that names somewhere off the road
 * stays a highlight; it never bends the line.
 */

import { TOURS, CITY_META, type CityId, type Tour } from "@/data/tours";
import { enrichDay } from "@/data/itinerary-scenes";
import { GRAND_DAYS, GRAND_TRAVERSE } from "@/data/grand-traverse";
import { placeForDay, placesInDay, REGIONS, type RegionId, PLACES_BY_ID } from "@/data/places";
import { xy } from "@/data/geo";
import { regionsByTrip } from "@/lib/catalogue";

export type RouteLine = {
  id: string;
  title: string;
  href: string;
  days: number;
  nights: number;
  city: CityId | "grand";
  cityName: string;
  /** Place ids in travel order, consecutive duplicates removed. */
  stops: string[];
  /** For each day, the index into `stops` where that day ends. */
  dayEnds: number[];
  regions: RegionId[];
  image: string;
  tagline: string;
};

const START: Record<string, string> = { MRK: "marrakech", RAK: "marrakech", FES: "fes", CMN: "casablanca", CAS: "casablanca", TNG: "tangier" };

type DayLike = { title: string; route?: string; highlights?: readonly string[] };

function between(a: string, b: string, p: string): number | null {
  const A = xy(a), B = xy(b), P = xy(p);
  if (!A || !B || !P) return null;
  const dx = B[0] - A[0], dy = B[1] - A[1];
  const len2 = dx * dx + dy * dy;
  if (len2 < 1) return null;
  const t = ((P[0] - A[0]) * dx + (P[1] - A[1]) * dy) / len2;
  if (t <= 0.04 || t >= 0.96) return null;
  const px = A[0] + t * dx - P[0], py = A[1] + t * dy - P[1];
  const off = Math.sqrt(px * px + py * py) / Math.sqrt(len2);
  return off < 0.38 ? t : null;
}

/**
 * A route written as "Merzouga → Tinghir → Todgha Gorge → Dadès Valley → Skoura"
 * already says the order, so it is read as written: each segment resolves to a
 * place (or to nothing — Tinghir, Erfoud and the airport are not places) and the
 * last one that resolves is where the day ends.
 */
function arrowRoute(route?: string): string[] | null {
  if (!route || !route.includes("→")) return null;
  const ids = route
    .split("→")
    .map((seg) => placeForDay(seg.replace(/[()]/g, " ").trim())?.id)
    .filter((id): id is string => !!id && !!xy(id) && !PLACES_BY_ID[id]?.dayTrip);
  return ids.filter((id, i) => id !== ids[i - 1]);
}

export function lineFromDays(days: DayLike[], start: string): { stops: string[]; dayEnds: number[] } {
  const stops: string[] = [start];
  const dayEnds: number[] = [];
  for (const d of days) {
    const prev = stops[stops.length - 1];
    const written = arrowRoute(d.route);
    if (written) {
      for (const id of written) if (id !== stops[stops.length - 1]) stops.push(id);
      dayEnds.push(stops.length - 1);
      continue;
    }
    let dest = placeForDay(d.title, d.route)?.id ?? prev;
    // "Sahara Sunrise — Return via Agdz & the Draa" names only where it starts;
    // a return day with no other destination goes back to where the trip began.
    if (dest === prev && /\breturn\b/i.test(d.title) && prev !== start) dest = start;
    if (dest !== prev && xy(dest)) {
      const via = placesInDay(d.title, d.route, d.highlights)
        .map((p) => p.id)
        .filter((id) => id !== dest && id !== prev && !PLACES_BY_ID[id]?.dayTrip)
        .map((id) => ({ id, t: between(prev, dest, id) }))
        .filter((w): w is { id: string; t: number } => w.t !== null)
        .sort((a, b) => a.t - b.t);
      for (const w of via) stops.push(w.id);
      stops.push(dest);
    }
    dayEnds.push(stops.length - 1);
  }
  return { stops, dayEnds };
}

let cache: RouteLine[] | null = null;

export function allRoutes(): RouteLine[] {
  if (cache) return cache;
  const byTrip = regionsByTrip();
  const tours = TOURS.map((t: Tour) => {
    const start = START[t.start] ?? t.city;
    const { stops, dayEnds } = lineFromDays(t.itinerary.map(enrichDay), start);
    return {
      id: t.id,
      title: t.title,
      href: `/tours/${t.city}/${t.id}`,
      days: t.days,
      nights: t.nights,
      city: t.city,
      cityName: CITY_META[t.city].name,
      stops,
      dayEnds,
      regions: [...(byTrip.get(t.id) ?? [])],
      image: t.image,
      tagline: t.tagline,
    } satisfies RouteLine;
  });
  const g = lineFromDays(GRAND_DAYS, START[GRAND_TRAVERSE.start] ?? "casablanca");
  const grand: RouteLine = {
    id: "grand-traverse",
    title: GRAND_TRAVERSE.name,
    href: "/tours/the-grand-traverse",
    days: GRAND_TRAVERSE.days,
    nights: GRAND_TRAVERSE.nights,
    city: "grand",
    cityName: "Casablanca",
    stops: g.stops,
    dayEnds: g.dayEnds,
    regions: [...(byTrip.get("grand-traverse") ?? [])],
    image: GRAND_TRAVERSE.hero,
    tagline: GRAND_TRAVERSE.subtitle,
  };
  cache = [grand, ...tours];
  return cache;
}

export const routeById = (id: string) => allRoutes().find((r) => r.id === id);

/**
 * How many itineraries drive each leg — the weight of the line on the hero map.
 * Keyed "a|b" with the pair sorted, so a leg is the same leg in both directions.
 */
export function legWeights(): { a: string; b: string; n: number }[] {
  const m = new Map<string, Set<string>>();
  for (const r of allRoutes()) {
    for (let i = 1; i < r.stops.length; i++) {
      const [a, b] = [r.stops[i - 1], r.stops[i]].sort();
      if (a === b) continue;
      const k = `${a}|${b}`;
      if (!m.has(k)) m.set(k, new Set());
      m.get(k)!.add(r.id);
    }
  }
  return [...m.entries()].map(([k, s]) => {
    const [a, b] = k.split("|");
    return { a, b, n: s.size };
  });
}

export { REGIONS };

/** Every itinerary whose line passes through a place. */
export const routesThrough = (placeId: string) => allRoutes().filter((r) => r.stops.includes(placeId));

/** "Marrakech → Erg Chebbi → Fes": the main stops of a line, for a one-line summary. */
export function routeSummary(stops: string[], max = 4): string {
  const names = stops.map((id) => PLACES_BY_ID[id]?.name ?? id);
  const uniq = names.filter((n, i) => n !== names[i - 1]);
  if (uniq.length <= max) return uniq.join(" → ");
  // Keep the start, the end, and evenly spaced stops between them.
  const keep = new Set([0, uniq.length - 1]);
  const step = (uniq.length - 1) / (max - 1);
  for (let k = 1; k < max - 1; k++) keep.add(Math.round(k * step));
  return [...keep].sort((a, b) => a - b).map((i) => uniq[i]).join(" → ");
}

/**
 * Per day, how much of the line is inked by the end of it and where the day
 * ends — what a scroll-synced map needs. `frac` is measured along the drawn
 * curve (stopFractions), so the tip lands on the node.
 */
export function dayMarks(r: Pick<RouteLine, "stops" | "dayEnds">, fractions: number[]) {
  return r.dayEnds.map((end) => ({ frac: fractions[end] ?? 1, stop: r.stops[end] }));
}
