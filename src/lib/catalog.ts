import { TOURS, CITY_META, type CityId } from "@/data/tours";
import { GRAND_TRAVERSE } from "@/data/grand-traverse";
import { tripName } from "@/data/names";
import { allRoutes, routeSummary } from "@/lib/routes";
import { leadPhoto, photo, type Photo } from "@/lib/photos";
import { journeys, KIND_LABEL, type Kind } from "@/lib/journeys";
import type { Price } from "@/lib/price";
import type { RegionId } from "@/data/places";
import sketches from "@/generated/sketches.json";
import { CITY_TOUR_PRICES } from "@/data/prices";

/**
 * One list of everything bookable as a journey: the 22 city tours, the Grand
 * Traverse and the journeys stored in content/journeys. Every listing, filter
 * and count on the site reads from here.
 */
export type Entry = {
  id: string;
  href: string;
  name: string;
  /** The catalogue title, kept for search (page <title>). */
  title: string;
  kind: Kind;
  kindLabel: string;
  city: CityId | "grand";
  cityName: string;
  days: number;
  nights: number;
  route: string;
  regions: RegionId[];
  price: Price | null;
  photo: Photo | null;
  tagline: string;
  /** Set departure dates (the Grand Traverse). */
  dated?: boolean;
  /** The route, sketched in the outline's frame (src/generated/outline.json), drawn over the card. */
  sketch?: string;
};

const SKETCH = sketches as Record<string, string>;

let cache: Entry[] | null = null;

export function catalog(): Entry[] {
  if (cache) return cache;
  const routes = allRoutes();
  const tours: Entry[] = routes.map((r) => {
    const grand = r.id === "grand-traverse";
    const t = TOURS.find((x) => x.id === r.id);
    return {
      id: r.id,
      href: r.href,
      name: tripName(r.id, r.title),
      title: r.title,
      kind: "private",
      kindLabel: grand ? "Set dates, small group" : KIND_LABEL.private,
      city: r.city,
      cityName: r.cityName,
      days: r.days,
      nights: r.nights,
      route: routeSummary(r.stops).replace(/ → /g, " to "),
      regions: r.regions,
      price: grand
        ? { amount: GRAND_TRAVERSE.priceFrom, currency: "USD", basis: "per person" }
        : CITY_TOUR_PRICES[r.id]
          ? { amount: CITY_TOUR_PRICES[r.id], currency: "USD", basis: "per person" }
          : null,
      photo: leadPhoto(r.stops, r.id) ?? (t ? photo(t.image) ?? null : null),
      tagline: r.tagline,
      dated: grand,
    };
  });
  const imported: Entry[] = journeys().map((j) => ({
    id: j.slug,
    href: `/tours/${j.city}/${j.slug}`,
    name: j.name,
    title: j.name,
    kind: j.kind,
    kindLabel: KIND_LABEL[j.kind],
    city: j.city,
    cityName: CITY_META[j.city].name,
    days: j.days,
    nights: j.nights,
    route: j.start === j.end ? `From ${j.start}` : `${j.start} to ${j.end}`,
    regions: j.regions,
    price: j.price,
    photo: photo(j.photos.card ?? j.photos.hero) ?? null,
    tagline: j.tagline,
  }));
  cache = [...tours, ...imported].map((e) => (SKETCH[e.id] ? { ...e, sketch: SKETCH[e.id] } : e));
  return cache;
}

export const entryById = (id: string) => catalog().find((e) => e.id === id);

export const LENGTHS = [
  { id: "3-5", label: "3 to 5 days", min: 1, max: 5 },
  { id: "6-8", label: "6 to 8 days", min: 6, max: 8 },
  { id: "9-12", label: "9 to 12 days", min: 9, max: 12 },
  { id: "13-15", label: "13 to 15 days", min: 13, max: 15 },
  { id: "16-20", label: "16 to 20 days", min: 16, max: 20 },
] as const;

export const KINDS: { id: Kind; label: string }[] = (["private", "luxury", "rail", "foot", "self-drive"] as Kind[]).map((k) => ({ id: k, label: KIND_LABEL[k] }));
