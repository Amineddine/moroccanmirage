import type { Metadata } from "next";
import TourFilter from "@/components/lime/TourFilter";
import { Crumbs, Head, Hero, JsonLd } from "@/components/lime/Ui";
import { CITY_IDS, CITY_META } from "@/data/tours";
import { REGIONS, type RegionId } from "@/data/places";
import { SITE_URL } from "@/data/site";
import { catalog, KINDS, LENGTHS } from "@/lib/catalog";
import { photo } from "@/lib/photos";
import type { CSSProperties } from "react";

export async function generateMetadata(): Promise<Metadata> {
  const n = catalog().length;
  return {
    title: `All ${n} private journeys through Morocco`,
    description: `Every private journey we run, from 3 to 20 days: with a driver-guide, by rail, on foot or self-drive. Filter by length, where you start, how you travel, or what you want to see.`,
    alternates: { canonical: "/tours" },
  };
}

export default function ToursPage() {
  const all = catalog();
  const hero = photo("/photos/aitbenhaddou.jpg")!;
  const used = new Set(all.map((e) => e.city));
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Moroccan Mirage private journeys",
          numberOfItems: all.length,
          itemListElement: all.map((e, i) => ({ "@type": "ListItem", position: i + 1, name: e.name, url: `${SITE_URL}${e.href}` })),
        }}
      />
      <Hero p={hero} short quick>
        <h1 className="t-hero" style={{ "--o": 0 } as CSSProperties}>
          Journeys
        </h1>
        <p className="t-lead" style={{ "--o": 1 } as CSSProperties}>
          {all.length} private journeys, from 3 days to 20, by road, by rail and on foot.
        </p>
      </Hero>
      <section className="section section--tight" aria-label="All journeys">
        <div className="wrap">
          <div className="axis" style={{ marginBottom: "var(--s5)" }}>
            <Crumbs items={[{ name: "Journeys", href: "/tours" }]} />
          </div>
          <TourFilter
            entries={all}
            lengths={LENGTHS.map((l) => ({ ...l }))}
            cities={CITY_IDS.filter((c) => used.has(c)).map((c) => ({ id: c, label: CITY_META[c].name }))}
            regions={(Object.keys(REGIONS) as RegionId[]).map((r) => ({ id: r, label: REGIONS[r].replace(/^The /, "") }))}
            kinds={KINDS.filter((k) => all.some((e) => e.kind === k.id))}
          />
        </div>
      </section>
      <section className="section section--deep" aria-labelledby="own-h">
        <div className="wrap">
          <Head id="own-h" title="Or draw your own" lead="Every journey is private, so any of them can change: more nights here, a day less there, a different airport." />
          <p className="axis" style={{ marginTop: "var(--s5)" }}>
            <a className="btn" href="/customize">
              Plan a journey
            </a>
          </p>
        </div>
      </section>
    </>
  );
}
