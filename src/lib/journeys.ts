import fs from "node:fs";
import path from "node:path";
import type { Price } from "@/lib/price";
import type { CityId } from "@/data/tours";
import type { RegionId } from "@/data/places";

/**
 * Journeys stored as structured content: one JSON file per journey in
 * content/journeys/. Adding a journey is adding a file (then running
 * `npm run maps` to draw its route); no code changes.
 *
 * `sourceRef` keeps each journey traceable to the supplier file it was
 * adapted from. It is never rendered.
 */
export type Mode = "road" | "rail" | "foot" | "camel" | "track";
export type Kind = "private" | "luxury" | "rail" | "foot" | "self-drive" | "day";

export type Leg = {
  mode: Mode;
  /** Gazetteer ids (scripts/map/gazetteer.mjs), in travel order. */
  via: string[];
  /** Kilometres; absent for walks, which are counted in hours. */
  km?: number;
  /** Driving or riding time, as written ("4 h 30"). */
  time?: string;
  /** Hours on foot for walking legs. */
  hours?: string;
  /** The day returns to where it began; `km` is the whole round. */
  loop?: boolean;
  /** A there-and-back on the same road; `km` and `time` are one way. */
  each?: boolean;
  estimate?: boolean;
};

export type JourneyDay = {
  day: number;
  title: string;
  route: string;
  text: string;
  overnight?: string;
  /** Gazetteer id of where the day ends (for the map). */
  stop: string;
  meals: string[];
  lodging?: string;
  legs: Leg[];
  /** Walking days: altitude and climb, from the source's own figures. */
  altitude?: { max?: number; gain?: number; loss?: number; walk?: string };
  photo?: string;
};

export type Journey = {
  slug: string;
  sourceRef: string;
  name: string;
  kind: Kind;
  tags?: string[];
  city: CityId;
  start: string;
  end: string;
  days: number;
  nights: number;
  price: Price;
  tagline: string;
  intro: string[];
  itinerary: JourneyDay[];
  /** The journey in a few lines, for readers who scan before they read. */
  highlights?: string[];
  included: string[];
  excluded: string[];
  notes?: string[];
  /** "Pace", "Walking", "Accommodation"…: shown under "Before you book". */
  practical?: { label: string; value: string }[];
  /** Questions this journey raises; the site's general questions follow. */
  faq?: { q: string; a: string }[];
  /** The elevation profile, when it is not the first road day over a high pass (walks name their own). */
  profile?: { day: number; mode?: Mode; marks?: [string, number, number?][] };
  regions: RegionId[];
  photos: { hero: string; card?: string };
};

export type Excursion = Omit<Journey, "kind" | "city"> & { kind: "day"; city: CityId; duration: string };

const DIR = path.join(process.cwd(), "content", "journeys");
let cache: Journey[] | null = null;

export function journeys(): Journey[] {
  if (cache) return cache;
  if (!fs.existsSync(DIR)) return (cache = []);
  cache = fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")) as Journey)
    .sort((a, b) => a.days - b.days || a.name.localeCompare(b.name));
  return cache;
}

export const journeyBySlug = (slug: string) => journeys().find((j) => j.slug === slug);

export const KIND_LABEL: Record<Kind, string> = {
  private: "With a driver-guide",
  luxury: "Luxury",
  rail: "By rail",
  foot: "On foot",
  "self-drive": "Self-drive",
  day: "Day trip",
};
