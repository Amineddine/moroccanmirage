import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Tile from "@/components/wall/Tile";
import { Wall } from "@/components/wall/Wall";
import { CITY_META, CITY_IDS, TOURS_BY_CITY, type CityId } from "@/data/tours";
import { regionsByTrip, placesByReach } from "@/lib/catalogue";
import { REGIONS } from "@/data/places";
import { SITE_URL } from "@/data/site";

export function generateStaticParams() {
  return CITY_IDS.map((city) => ({ city }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city } = await params;
  const meta = CITY_META[city as CityId];
  if (!meta) return {};
  return {
    title: `Tours from ${meta.name}`,
    description: meta.intro,
    alternates: { canonical: `/tours/${city}` },
    openGraph: { title: `Tours from ${meta.name} — Moroccan Mirage`, description: meta.intro },
  };
}

/** A departure city hub — the itineraries that leave from here, and where they reach. */
export default async function CityPage({ params }: { params: Promise<{ city: string }> }) {
  const { city } = await params;
  const meta = CITY_META[city as CityId];
  if (!meta) notFound();

  const tours = TOURS_BY_CITY(city as CityId);
  const byTrip = regionsByTrip();

  // Places these particular itineraries reach, most-visited first.
  const ids = new Set<string>();
  tours.forEach((t) => byTrip.get(t.id));
  const reach = placesByReach().filter((p) => !p.dayTrip).slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Tours from ${meta.name}`,
    numberOfItems: tours.length,
    itemListElement: tours.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.title,
      url: `${SITE_URL}/tours/${t.city}/${t.id}`,
    })),
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="mx-auto max-w-[1220px] px-6 pt-28 pb-12 lg:px-12 md:pt-36">
        <nav className="mono-note mb-7">
          <Link href="/tours" className="hover:text-gold">
            Itineraries
          </Link>
          <span className="text-faint"> / {meta.name}</span>
        </nav>

        <p className="tile__eyebrow !text-[10.5px] !tracking-[0.30em]">
          <span aria-hidden className="tile__star">
            ✦
          </span>
          {meta.epithet}
        </p>
        <h1 className="font-display mt-5 max-w-[16ch] text-[clamp(2.2rem,5.4vw,3.8rem)] leading-[1.03] font-light text-bone">
          Tours from {meta.name}
        </h1>
        <p className="mt-7 max-w-[60ch] text-[16px] leading-[1.8] text-muted">{meta.intro}</p>
        <p className="mono-note mt-7">
          {tours.length} itineraries · {Math.min(...tours.map((t) => t.days))}–
          {Math.max(...tours.map((t) => t.days))} days
        </p>
      </section>

      <section className="mx-auto max-w-[1220px] px-6 pb-20 lg:px-12 md:pb-24">
        <Wall>
          {tours.map((t, i) => (
            <Tile
              key={t.id}
              alt={i % 4 === 1 || i % 4 === 2}
              priority={i < 2}
              eyebrow={`${t.days} days / ${t.nights} nights`}
              title={t.title}
              href={`/tours/${t.city}/${t.id}`}
              image={{ src: t.image, alt: t.title }}
              blurb={t.tagline}
              lines={[
                {
                  label: "Crosses",
                  value:
                    [...(byTrip.get(t.id) ?? [])].map((r) => REGIONS[r].replace(/^The /, "")).join(" · ") ||
                    "—",
                },
              ]}
              footLeft={`${t.start} → ${t.end}`}
            />
          ))}
        </Wall>
      </section>

      <section className="border-t border-bone/[0.07] bg-abyss">
        <div className="mx-auto max-w-[1220px] px-6 py-16 lg:px-12 md:py-20">
          <h2 className="font-display mb-6 text-[clamp(1.3rem,2.6vw,1.9rem)] font-light text-bone">
            Where these routes reach
          </h2>
          <Wall>
            {reach.map((p, i) => (
              <Tile
                key={p.id}
                alt={i % 4 === 1 || i % 4 === 2}
                eyebrow={REGIONS[p.region]}
                title={p.name}
                href={`/places/${p.id}`}
                image={p.image}
                placeholder={p.placeholder}
                blurb={p.blurb}
                footLeft={`In ${p.trips} itineraries`}
              />
            ))}
          </Wall>
        </div>
      </section>

      <section className="mx-auto max-w-[1220px] px-6 py-16 lg:px-12 md:py-20">
        <h2 className="font-display text-[clamp(1.3rem,2.6vw,1.9rem)] font-light text-bone">
          Landing somewhere else?
        </h2>
        <ul className="mt-6 flex flex-wrap gap-2">
          {CITY_IDS.filter((c) => c !== city).map((c) => (
            <li key={c}>
              <Link href={`/tours/${c}`} className="tile__chip hover:!border-gold">
                {CITY_META[c].name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
