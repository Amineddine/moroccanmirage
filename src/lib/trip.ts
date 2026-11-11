import { TOURS, CITY_META, INCLUDED, EXCLUDED, type Tour } from "@/data/tours";
import { enrichDay } from "@/data/itinerary-scenes";
import { AIRPORTS, imperial } from "@/data/plain";
import { tripName } from "@/data/names";
import { routeById, routeSummary } from "@/lib/routes";
import { dayPhoto, leadPhoto, photo, type Photo } from "@/lib/photos";
import { journeyBySlug, journeys, KIND_LABEL, type Journey, type Leg, type Mode } from "@/lib/journeys";
import { catalog, type Entry } from "@/lib/catalog";
import { GRAND_TRAVERSE, GRAND_DAYS, GRAND_INCLUDED, GRAND_EXCLUDED, GRAND_PRACTICAL, GRAND_FAQ } from "@/data/grand-traverse";
import { SITE_FAQ } from "@/data/faq";
import type { Price } from "@/lib/price";
import stats from "@/generated/route-stats.json";
import { CITY_TOUR_PRICES } from "@/data/prices";

/** What a journey page shows, whatever the journey's source. */
/** `loop`: km is the whole there-and-back; `each`: km is one way and the day returns the same way. */
export type LegView = { mode: Mode; km?: number; time?: string; hours?: string; estimate?: boolean; loop?: boolean; each?: boolean };
export type DayView = {
  day: number;
  title: string;
  route?: string;
  text: string;
  overnight?: string;
  meals?: string;
  lodging?: string;
  legs: LegView[];
  drive?: string;
  photo: Photo | null;
  profile?: boolean;
  /** Walking days: "Highest point 900 m (2,955 ft); 50 m up, 70 m down". */
  altitude?: string;
};

const ft = (m: number) => `${(Math.round((m * 3.28084) / 5) * 5).toLocaleString("en-US")} ft`;
function altitudeWords(a?: { max?: number; gain?: number; loss?: number }): string | undefined {
  if (!a || (a.max == null && a.gain == null && a.loss == null)) return undefined;
  const parts: string[] = [];
  if (a.max != null) parts.push(`highest point ${a.max.toLocaleString("en-US")} m (${ft(a.max)})`);
  const climb = [a.gain != null ? `${a.gain.toLocaleString("en-US")} m (${ft(a.gain)}) up` : "", a.loss != null ? `${a.loss.toLocaleString("en-US")} m (${ft(a.loss)}) down` : ""].filter(Boolean).join(", ");
  if (climb) parts.push(climb);
  const s = parts.join("; ");
  return s[0].toUpperCase() + s.slice(1);
}
export type TripView = {
  id: string;
  href: string;
  title: string;
  name: string;
  kindLabel: string;
  city: Entry["city"];
  cityName: string;
  days: number;
  nights: number;
  start: string;
  end: string;
  tagline: string;
  intro: string[];
  price: Price | null;
  hero: Photo | null;
  itinerary: DayView[];
  included: string[];
  excluded: string[];
  notes: string[];
  highlights?: string[];
  travel: string;
  related: Entry[];
  faq: { q: string; a: string }[];
  practical?: { label: string; value: string }[];
  dates?: string;
};

type Stats = Record<string, { days: Record<string, LegView[]>; profileDay?: number; overnight?: Record<string, string> }>;
const S = stats as Stats;

const MODE_WORD: Record<Mode, string> = { road: "road", rail: "rail", foot: "on foot", camel: "camel", track: "desert track" };
function travelWords(legs: LegView[]): string {
  const modes = [...new Set(legs.map((l) => l.mode))];
  const words = modes.map((m) => (m === "foot" ? "on foot" : m === "camel" ? "by camel" : m === "track" ? "on desert tracks" : `by ${MODE_WORD[m]}`));
  if (words.length <= 1) return words[0] ? words[0][0].toUpperCase() + words[0].slice(1) : "By road";
  const s = words.slice(0, -1).join(", ") + " and " + words[words.length - 1];
  return s[0].toUpperCase() + s.slice(1);
}

const mealWords = (m: string[]) => (m.length ? m.join(", ").replace(/, ([^,]*)$/, " and $1") : "Not included");

export function fromTour(t: Tour): TripView {
  const r = routeById(t.id)!;
  const hero = leadPhoto(r.stops, t.id) ?? photo(t.image) ?? null;
  const used = new Set<string>(hero ? [hero.src] : []);
  const st = S[t.id];
  const days = t.itinerary.map(enrichDay).map((d) => ({
    day: d.day,
    title: d.title,
    text: imperial(d.description),
    legs: st?.days[String(d.day)] ?? [],
    drive: d.drive ? imperial(d.drive) : undefined,
    photo: dayPhoto(d, used),
    profile: st?.profileDay === d.day,
  }));
  const city = CITY_META[t.city];
  // Half board on every city tour (client decision, session 2): dinner the first evening,
  // breakfast and dinner each full day, breakfast on the last morning; lunch is not included.
  const nightOf = (n: number) => st?.overnight?.[String(n)];
  const desert = (n: number) => nightOf(n) === "Erg Chebbi";
  for (const d of days) {
    const night = nightOf(d.day);
    Object.assign(d, {
      overnight: night ? (desert(d.day) ? "Erg Chebbi, in a camp among the dunes" : night) : undefined,
      meals: d.day === 1 ? "Dinner" : d.day > t.nights ? "Breakfast" : "Breakfast and dinner",
      lodging: night ? (desert(d.day) ? "A desert camp among the dunes" : "A hand-picked hotel or riad") : undefined,
    });
  }
  const camp = days.some((d) => desert(d.day));
  const price = CITY_TOUR_PRICES[t.id];
  return {
    id: t.id,
    href: `/tours/${t.city}/${t.id}`,
    title: t.title,
    name: tripName(t.id, t.title),
    kindLabel: `Private, with your own driver`,
    city: t.city,
    cityName: city.name,
    days: t.days,
    nights: t.nights,
    start: city.name,
    end: routeSummary(r.stops).split(" → ").pop() ?? city.name,
    tagline: t.tagline,
    intro: [imperial(t.summary)],
    price: price ? { amount: price, currency: "USD", basis: "per person" } : null,
    hero,
    itinerary: days,
    // The tour's own inclusions (data/tours.ts INCLUDED / EXCLUDED), written out in full.
    included: [
      "A private driver and air-conditioned vehicle (SUV or minivan) for the whole journey",
      `Pick-up from your hotel or riad in ${city.name} and drop-off at the end`,
      camp ? "Hand-picked hotels and riads, and a night in a desert camp among the dunes of Erg Chebbi" : "Hand-picked hotels and riads",
      "Breakfast and dinner every day: dinner on the first evening, breakfast on the last morning",
      "Local guides where the day names a guided visit",
      ...(camp ? ["A camel trek into the dunes, one camel per person", "Sandboarding in the dunes, if you would like to try"] : []),
      "Stops wherever you ask",
    ],
    excluded: ["International flights", "Travel insurance", "Lunches", "Drinks", "Entrance tickets to monuments and museums", "Tips for your driver and guides", "Personal expenses"],
    notes: [],
    practical: [
      { label: "Travel", value: "By road in a private air-conditioned vehicle with your own driver; every leg and its distance is listed day by day." },
      { label: "Meals", value: "Half board: breakfast and dinner each day; lunch is yours to choose on the road." },
      { label: "Accommodation", value: camp ? "Hand-picked hotels and riads, and a desert camp among the dunes of Erg Chebbi." : "Hand-picked hotels and riads." },
      { label: "Private", value: "Your party only, on your own dates; the route and the pace can be changed when you ask for your plan." },
    ],
    travel: "By road, with your own driver",
    related: catalog().filter((e) => e.city === t.city && e.id !== t.id).slice(0, 3),
    faq: SITE_FAQ.slice(0, 6),
  };
}

export function fromJourney(j: Journey): TripView {
  const st = S[j.slug];
  const legsOf = (day: number, raw: Leg[]): LegView[] => st?.days[String(day)] ?? raw.map((l) => ({ mode: l.mode, km: l.km, time: l.time, hours: l.hours, estimate: l.estimate, loop: l.loop, each: l.each }));
  const days: DayView[] = j.itinerary.map((d) => ({
    day: d.day,
    title: d.title,
    route: d.route,
    text: d.text,
    overnight: d.overnight,
    meals: mealWords(d.meals),
    lodging: d.lodging,
    legs: legsOf(d.day, d.legs),
    photo: d.photo ? photo(d.photo) ?? null : null,
    profile: st?.profileDay === d.day,
    altitude: altitudeWords(d.altitude),
  }));
  return {
    id: j.slug,
    href: `/tours/${j.city}/${j.slug}`,
    title: j.name,
    name: j.name,
    kindLabel: KIND_LABEL[j.kind],
    city: j.city,
    cityName: CITY_META[j.city].name,
    days: j.days,
    nights: j.nights,
    start: j.start,
    end: j.end,
    tagline: j.tagline,
    intro: j.intro,
    price: j.price,
    hero: photo(j.photos.hero) ?? null,
    itinerary: days,
    included: j.included,
    excluded: j.excluded,
    notes: j.notes ?? [],
    highlights: j.highlights,
    travel: travelWords(days.flatMap((d) => d.legs)),
    related: catalog().filter((e) => e.id !== j.slug && (e.kind === j.kind || e.city === j.city)).slice(0, 3),
    faq: [...(j.faq ?? []), ...SITE_FAQ.slice(0, j.faq?.length ? 4 : 6)],
    practical: j.practical,
  };
}

export function tripFor(city: string, id: string): TripView | null {
  const t = TOURS.find((x) => x.id === id && x.city === city);
  if (t) return fromTour(t);
  const j = journeyBySlug(id);
  return j && j.city === city ? fromJourney(j) : null;
}

export const tripParams = () => [...TOURS.map((t) => ({ city: t.city, tourId: t.id })), ...journeys().map((j) => ({ city: j.city, tourId: j.slug }))];

export function fromGrand(): TripView {
  const r = routeById("grand-traverse")!;
  const hero = leadPhoto(r.stops, "grand-traverse");
  const used = new Set<string>(hero ? [hero.src] : []);
  const st = S["grand-traverse"];
  return {
    id: "grand-traverse",
    href: "/tours/the-grand-traverse",
    title: GRAND_TRAVERSE.name,
    name: GRAND_TRAVERSE.name,
    kindLabel: "Set dates, private and chauffeured",
    city: "grand",
    cityName: "Casablanca",
    days: GRAND_TRAVERSE.days,
    nights: GRAND_TRAVERSE.nights,
    start: "Casablanca",
    end: "Casablanca",
    tagline: GRAND_TRAVERSE.subtitle,
    intro: [GRAND_TRAVERSE.subtitle.replace(" — ", ": "), GRAND_TRAVERSE.seasonsCopy],
    price: { amount: GRAND_TRAVERSE.priceFrom, currency: "USD", basis: "per person" },
    hero,
    itinerary: GRAND_DAYS.map((d) => ({
      day: d.day,
      title: d.title,
      route: d.route.replace(/ → /g, " to "),
      text: imperial(d.body),
      overnight: d.overnight ? `${d.overnight.property}, ${d.overnight.city}` : undefined,
      meals: d.meals.replace(/^—\s*/, "").replace(/^\((.*)\)$/, "$1") || undefined,
      legs: st?.days[String(d.day)] ?? [],
      drive: d.drive.replace(/\s*\/\/.*$/, ""),
      photo: dayPhoto({ title: d.title, route: d.route, highlights: d.highlights }, used),
      profile: st?.profileDay === d.day,
    })),
    included: [...GRAND_INCLUDED],
    excluded: [...GRAND_EXCLUDED],
    notes: [...GRAND_TRAVERSE.quotation?.notes ?? []],
    travel: "By road, with your own driver-guide",
    related: catalog().filter((e) => e.city === "casablanca").slice(0, 3),
    faq: GRAND_FAQ.map((x) => ({ q: x.q, a: x.a })),
    practical: GRAND_PRACTICAL.map((x) => ({ label: x.label, value: x.value })),
    dates: GRAND_TRAVERSE.dates,
  };
}
