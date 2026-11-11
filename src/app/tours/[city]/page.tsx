import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import JourneyCard from "@/components/lime/JourneyCard";
import { Crumbs, Facts, Head, Hero, JsonLd } from "@/components/lime/Ui";
import { CITY_IDS, CITY_META, type CityId } from "@/data/tours";
import { AIRPORTS } from "@/data/plain";
import { SITE_URL } from "@/data/site";
import { catalog } from "@/lib/catalog";
import { photo } from "@/lib/photos";
import OverviewMap from "@/components/lime/OverviewMap";
import outline from "@/generated/outline.json";

const AIRPORT_XY = outline.airports as unknown as Record<string, [number, number]>;

export const dynamicParams = false;
export function generateStaticParams() {
  return CITY_IDS.map((city) => ({ city }));
}

const fromCity = (c: string) => catalog().filter((e) => e.city === c);

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }): Promise<Metadata> {
  const { city } = await params;
  const meta = CITY_META[city as CityId];
  if (!meta) return {};
  const n = fromCity(city).length;
  return {
    title: `Private journeys from ${meta.name}`,
    description: `${n} private ${n === 1 ? "journey" : "journeys"} starting at ${meta.name} (${AIRPORTS[city].code}). Your driver-guide meets you inside arrivals. ${meta.intro}`.slice(0, 158),
    alternates: { canonical: `/tours/${city}` },
  };
}

export default async function CityPage({ params }: { params: Promise<{ city: string }> }) {
  const { city } = await params;
  const meta = CITY_META[city as CityId];
  if (!meta) notFound();
  const list = fromCity(city);
  const hero = meta.image ? photo(meta.image) : null;
  const title = (
    <>
      <p className="t-label" style={{ "--o": 0 } as CSSProperties}>
        {meta.epithet}
      </p>
      <h1 className="t-hero" style={{ "--o": 1 } as CSSProperties}>
        Journeys from {meta.name}
      </h1>
      <p className="t-lead" style={{ "--o": 2 } as CSSProperties}>
        {meta.intro}
      </p>
    </>
  );
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: `Private journeys from ${meta.name}`,
          numberOfItems: list.length,
          itemListElement: list.map((e, i) => ({ "@type": "ListItem", position: i + 1, name: e.name, url: `${SITE_URL}${e.href}` })),
        }}
      />
      {hero ? (
        <Hero p={hero} short quick>
          {title}
        </Hero>
      ) : (
        <section className="section section--tight">
          <div className="wrap axis stack">{title}</div>
        </section>
      )}
      <section className="section section--tight" aria-label="At a glance">
        <div className="wrap axis" style={{ display: "flex", flexDirection: "column", gap: "var(--s5)" }}>
          <Crumbs items={[{ name: "Journeys", href: "/tours" }, { name: meta.name, href: `/tours/${city}` }]} />
          <Facts
            items={[
              { k: "Airport", v: `${AIRPORTS[city].name} (${AIRPORTS[city].code})` },
              { k: "Journeys from here", v: String(list.length) },
              { k: "Lengths", v: list.length ? `${Math.min(...list.map((e) => e.days))} to ${Math.max(...list.map((e) => e.days))} days` : "Built to order" },
            ]}
          />
        </div>
      </section>
      <section className="section section--tight" aria-label={`Journeys from ${meta.name}`} style={{ paddingTop: 0 }}>
        <div className="wrap">
          <ul className="jlist">
            {list.map((e, i) => (
              <JourneyCard key={e.id} e={e} delay={(i % 3) * 120} sizes="(min-width: 1080px) 30vw, (min-width: 640px) 46vw, 92vw" />
            ))}
          </ul>
        </div>
      </section>
      {list.length > 0 && (
        <section className="section section--light" aria-labelledby="citymap-h">
          <div className="wrap">
            <Head id="citymap-h" title={`Every journey from ${meta.name}, drawn`} lead={`The ${list.length} routes that start here, on one map; the others stay faint behind them.`} />
            <div style={{ marginTop: "var(--s6)" }}>
              <OverviewMap visible={list.map((e) => e.id)} pin={AIRPORT_XY[city]} />
            </div>
          </div>
        </section>
      )}
      <section className="section section--deep" aria-labelledby="other-h">
        <div className="wrap wrap--mid">
          <Head id="other-h" title="Starting somewhere else" />
          <ul className="ways">
            {CITY_IDS.filter((c) => c !== city).map((c) => (
              <li key={c}>
                <Link href={`/tours/${c}`}>
                  <span className="ways__k">{CITY_META[c].name}</span>
                  <span className="ways__n">
                    {AIRPORTS[c].name} ({AIRPORTS[c].code}), {fromCity(c).length} {fromCity(c).length === 1 ? "journey" : "journeys"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
