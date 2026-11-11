import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Planner, { type Pic, type PlanEntry } from "@/components/lime/Planner";
import { Crumbs, Hero } from "@/components/lime/Ui";
import { catalog } from "@/lib/catalog";
import { photo } from "@/lib/photos";
import { fromPrice } from "@/lib/price";
import { CITY_IDS, CITY_META } from "@/data/tours";
import { REGIONS } from "@/data/places";
import { whatsapp } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Plan a journey",
  description:
    "Six questions: how long, where you land, what you want to see, pace, season and party size. The map redraws the journeys that fit as you answer; a written day-by-day plan and a price come back within 24 hours.",
  alternates: { canonical: "/customize" },
};

const pic = (src: string): Pic | null => {
  const p = photo(src);
  return p ? { src: p.src, alt: p.alt, w: p.width, h: p.height } : null;
};

// Every answer is shown with a real photograph of what it means; an airport we have no photograph of shows its place on the map instead.
const DURATIONS = [
  { id: "3-5", label: "3 to 5 days", min: 1, max: 5, note: "A first taste: the desert, or the north", pic: pic("/photos/b-31.jpg") },
  { id: "6-8", label: "6 to 8 days", min: 6, max: 8, note: "The classic loop, unhurried", pic: pic("/photos/img-4714.jpg") },
  { id: "9-12", label: "9 to 12 days", min: 9, max: 12, note: "Cities, mountains, the Sahara and the coast", pic: pic("/photos/chefchaouen-1.jpg") },
  { id: "13-20", label: "13 to 20 days", min: 13, max: 20, note: "The whole country, end to end", pic: pic("/photos/essaouira-2.jpg") },
];
const CITY_PIC: Partial<Record<string, string>> = { marrakech: "/TOURS FROM MARRAKECH.jpg", casablanca: "/TOURS FROM CASABLANCA.avif", tangier: "/tangier tour 2.jpg", fes: "/fes tour 3.jpg" };
const REGION_PIC: Record<string, string> = { sahara: "/photos/b-31.jpg", atlas: "/IMLIL.jpg", imperial: "/photos/tannerie.jpg", atlantic: "/photos/essaouira-1.jpg", north: "/photos/blue-home.jpg" };
const PACES = [
  { id: "slow", label: "Slow", note: "Two nights in most places, short drives", pic: pic("/photos/pool-nearby-ait-ben-haddou.jpg") },
  { id: "balanced", label: "Balanced", note: "Moving days and settled ones", pic: pic("/photos/aitbenahddou-kasbah.jpg") },
  { id: "full", label: "See it all", note: "Long, spectacular driving days", pic: pic("/photos/img-2791.jpg") },
];
const SEASONS = [
  { id: "spring", label: "March to May", note: "The rose valley in bloom; comfortable everywhere", pic: pic("/photos/skoura-and-valley-of-roses.jpg") },
  { id: "summer", label: "June to August", note: "Hot inland; the coast and the mountains stay pleasant", pic: pic("/ESSAOUIRA.jpg") },
  { id: "autumn", label: "September to November", note: "Clear desert skies; the busiest season", pic: pic("/photos/desert-sunset.jpg") },
  { id: "winter", label: "December to February", note: "Crisp days, snow on the High Atlas", pic: pic("/marrakech tour 2.jpg") },
];
const PARTIES = [
  { id: "2", label: "Two of us", note: "A saloon or a 4×4", pic: pic("/photos/two-seats-middle-of-the-sahara.jpg") },
  { id: "3-4", label: "Three or four", note: "A 4×4", pic: pic("/photos/desert-camp-again.jpg") },
  { id: "5-7", label: "Five to seven", note: "A minivan", pic: pic("/photos/img-7362.jpg") },
  { id: "8+", label: "Eight or more", note: "More than one vehicle", pic: pic("/photos/dji-091.jpg") },
];

/** The planner is the page; the photograph in front of it only sets the scene. */
export default function CustomizePage() {
  const all = catalog();
  const entries: PlanEntry[] = all.map((e) => ({
    id: e.id,
    name: e.name,
    href: e.href,
    days: e.days,
    city: e.city === "grand" ? "casablanca" : e.city,
    cityName: e.cityName,
    regions: e.regions,
    pic: e.photo ? { src: e.photo.src, alt: e.photo.alt, w: e.photo.width, h: e.photo.height } : null,
    price: e.price ? fromPrice(e.price).replace(/^From /, "from ") : null,
    kind: e.kind,
  }));
  const cities = CITY_IDS.map((c) => {
    const n = entries.filter((e) => e.city === c).length;
    return { id: c, label: CITY_META[c].name, note: n ? `${n} journey${n > 1 ? "s" : ""} start here` : "Journeys drawn to order", pic: CITY_PIC[c] ? pic(CITY_PIC[c]!) : null, at: c };
  });
  const regions = Object.entries(REGIONS).map(([id, name]) => ({ id, label: name.replace(/^The /, ""), pic: pic(REGION_PIC[id]) }));
  const hero = photo("/marrakech tour 5.jpg")!;

  return (
    <>
      <Hero p={hero} short quick caption={hero.caption}>
        <p className="t-label" style={{ "--o": 0 } as CSSProperties}>
          Six questions, then where to send it
        </p>
        <h1 className="t-hero" style={{ "--o": 1 } as CSSProperties}>
          Plan a journey
        </h1>
        <p className="t-lead" style={{ "--o": 2 } as CSSProperties}>
          The map redraws the journeys that fit as you answer. A written plan and a price come back within 24 hours.
        </p>
      </Hero>
      <section className="section section--tight" aria-label="The planner">
        <div className="wrap">
          <div className="pl-top">
            <Crumbs items={[{ name: "Plan a journey", href: "/customize" }]} />
            <a className="more" href={whatsapp("Hello, I'd rather plan my Morocco journey by message.")} target="_blank" rel="noopener noreferrer">
              Rather talk? WhatsApp us
            </a>
          </div>
          <Planner entries={entries} durations={DURATIONS} cities={cities} regions={regions} paces={PACES} seasons={SEASONS} parties={PARTIES} />
        </div>
      </section>
    </>
  );
}
