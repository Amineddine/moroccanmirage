/**
 * Catalogue derivation — every count the pages display, computed from the
 * repository at build time. Nothing here is hand-maintained, so a data change
 * moves every page with it.
 */

import { TOURS, CITY_META } from "@/data/tours";
import { enrichDay } from "@/data/itinerary-scenes";
import { GRAND_DAYS, GRAND_TRAVERSE } from "@/data/grand-traverse";
import { PLACES, REGIONS, placesInDay, type Place, type RegionId } from "@/data/places";

export type PlaceWithReach = Place & { trips: number };

/** Every day in the catalogue — 22 city tours plus the Grand Traverse. */
function allDays() {
  return [
    ...TOURS.flatMap((t) =>
      t.itinerary.map((d) => {
        const e = enrichDay(d);
        return { trip: t.id, title: e.title, route: undefined as string | undefined, highlights: e.highlights };
      })
    ),
    ...GRAND_DAYS.map((d) => ({
      trip: "grand-traverse",
      title: d.title,
      route: d.route as string | undefined,
      highlights: d.highlights as readonly string[],
    })),
  ];
}

/** Places ranked by how many of the 23 itineraries include them. */
export function placesByReach(): PlaceWithReach[] {
  const acc = new Map<string, Set<string>>(PLACES.map((p) => [p.id, new Set<string>()]));
  for (const d of allDays()) {
    for (const p of placesInDay(d.title, d.route, d.highlights)) acc.get(p.id)!.add(d.trip);
  }
  return PLACES.map((p) => ({ ...p, trips: acc.get(p.id)!.size })).sort((a, b) => b.trips - a.trips);
}

/** Which of the five regions each itinerary crosses. */
export function regionsByTrip(): Map<string, Set<RegionId>> {
  const m = new Map<string, Set<RegionId>>();
  for (const d of allDays()) {
    for (const p of placesInDay(d.title, d.route, d.highlights)) {
      if (!m.has(d.trip)) m.set(d.trip, new Set());
      m.get(d.trip)!.add(p.region);
    }
  }
  return m;
}

/**
 * The homepage twelve.
 *
 * One tile per place, ranked by itinerary reach, with a floor of two tiles in the
 * Sahara, the Atlas and the imperial cities and **one** on the coast and in the north.
 *
 * The floor was 2 everywhere until 2026-08-05. It was pushing Essaouira and Tangier
 * (4 itineraries each) onto the homepage over Dades and the Azrou cedars (20 each) —
 * the wall was reflecting the map rather than the catalogue. Dropping the coast and
 * the north to 1 raises total reach 186 → 218 and lifts the weakest tile from 4
 * itineraries to 10, while still showing all five regions, because Casablanca and
 * Chefchaouen earn their places on rank alone.
 */
export const REGION_FLOOR: Record<RegionId, number> = {
  sahara: 2,
  atlas: 2,
  imperial: 2,
  atlantic: 1,
  north: 1,
};

export const WALL_SIZE = 12;

export function homepagePlaces(): PlaceWithReach[] {
  const route = placesByReach().filter((p) => !p.dayTrip);
  const pick = route.slice(0, WALL_SIZE);

  for (const region of Object.keys(REGIONS) as RegionId[]) {
    while (pick.filter((p) => p.region === region).length < REGION_FLOOR[region]) {
      const add = route.find((p) => p.region === region && !pick.includes(p));
      if (!add) break;
      const counts: Partial<Record<RegionId, number>> = {};
      pick.forEach((p) => (counts[p.region] = (counts[p.region] ?? 0) + 1));
      const over = (Object.entries(counts) as [RegionId, number][])
        .filter(([r, n]) => n > REGION_FLOOR[r])
        .sort((a, b) => b[1] - a[1])[0]?.[0];
      if (!over) break;
      const drop = [...pick].reverse().find((p) => p.region === over)!;
      pick.splice(pick.indexOf(drop), 1);
      pick.push(add);
    }
  }
  return pick.sort((a, b) => b.trips - a.trips);
}

export function grandTraverseIncludes(placeId: string): boolean {
  return GRAND_DAYS.some((d) =>
    placesInDay(d.title, d.route, d.highlights).some((p) => p.id === placeId)
  );
}

export { CITY_META, GRAND_TRAVERSE, REGIONS };
