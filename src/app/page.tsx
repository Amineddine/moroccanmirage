import type { Metadata } from "next";
import Link from "next/link";
import Tile from "@/components/wall/Tile";
import { Wall, CoverageMeter, RegionRail } from "@/components/wall/Wall";
import {
  homepagePlaces,
  coverage,
  REGIONS,
  GRAND_TRAVERSE,
  CITY_META,
} from "@/lib/catalogue";
import { TOURS } from "@/data/tours";
import { SITE_URL, BRAND } from "@/data/site";
import { PLACES, type RegionId } from "@/data/places";

export const metadata: Metadata = {
  title: "Morocco, place by place",
  description:
    "Twenty-three private itineraries across Morocco, built day by day from the Sahara to the imperial cities. See where each trip actually goes before you ask for a quote.",
  alternates: { canonical: "/" },
};

export default function Home() {
  const places = homepagePlaces();
  const metrics = coverage();
  const rail = (Object.entries(REGIONS) as [RegionId, string][]).map(([id, name]) => ({
    name,
    n: places.filter((p) => p.region === id).length,
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: BRAND.name,
    url: SITE_URL,
    description:
      "Private, chauffeured travel across Morocco — 23 itineraries from the Sahara to the imperial cities.",
    areaServed: { "@type": "Country", name: "Morocco" },
    makesOffer: {
      "@type": "Offer",
      name: GRAND_TRAVERSE.name,
      price: String(GRAND_TRAVERSE.priceFrom),
      priceCurrency: GRAND_TRAVERSE.currency,
      availabilityStarts: GRAND_TRAVERSE.startDate,
    },
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* The thesis: the country as a set of places, priced honestly, before any atmosphere. */}
      <section className="mx-auto max-w-[1220px] px-6 pt-28 pb-10 lg:px-12 md:pt-36">
        <p className="tile__eyebrow !text-[10.5px] !tracking-[0.30em]">
          <span aria-hidden className="tile__star">
            ✦
          </span>
          {BRAND.city} — {BRAND.est}
        </p>
        <h1 className="font-display mt-5 max-w-[18ch] text-[clamp(2.4rem,6vw,4.4rem)] leading-[1.02] font-light text-bone">
          Morocco, <span className="italic text-amber">place by place</span>
        </h1>
        <p className="mt-7 max-w-[58ch] text-[16px] leading-[1.75] text-muted">
          {TOURS.length + 1} private itineraries, built day by day. Every place below is a real
          stop on real routes — the number under each one is how many of our trips actually reach
          it. Start from a place, not a brochure.
        </p>
      </section>

      {/* The wall */}
      <section className="mx-auto max-w-[1220px] px-6 pb-24 lg:px-12 md:pb-32">
        <CoverageMeter metrics={metrics} />
        <RegionRail counts={rail} />
        <Wall>
          <Tile
            wide
            priority
            eyebrow="Signature · fixed departure"
            title={GRAND_TRAVERSE.name}
            href="/tours/the-grand-traverse"
            image={{ src: GRAND_TRAVERSE.hero, alt: "The Grand Traverse route across Morocco" }}
            placeholder
            lines={[
              { label: "Departs", value: GRAND_TRAVERSE.dates },
              {
                label: "Route",
                value: `${GRAND_TRAVERSE.start} → ${GRAND_TRAVERSE.end} · ${GRAND_TRAVERSE.distanceMi} mi`,
              },
            ]}
            footLeft={`${GRAND_TRAVERSE.days} days · ${GRAND_TRAVERSE.nights} nights`}
            price={`$${GRAND_TRAVERSE.priceFrom.toLocaleString("en-US")} per person · final`}
          />

          {places.map((p, i) => (
            <Tile
              key={p.id}
              priority={i < 3}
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

        <p className="mono-note mt-6 !normal-case !tracking-[0.06em] text-faint">
          {places.length} of {PLACES.length} places, ranked by how many itineraries reach them.{" "}
          <Link href="/places" className="text-gold underline underline-offset-4">
            See every place →
          </Link>
        </p>
      </section>

      {/* Departure cities — the second way in */}
      <section className="border-t border-bone/[0.07] bg-abyss">
        <div className="mx-auto max-w-[1220px] px-6 py-20 lg:px-12 md:py-28">
          <h2 className="font-display text-[clamp(1.5rem,3vw,2.2rem)] font-light text-bone">
            Or start from where you land
          </h2>
          <Wall>
            {Object.entries(CITY_META).map(([id, meta], i) => (
              <Tile
                key={id}
                alt={i % 4 === 1 || i % 4 === 2}
                eyebrow={meta.epithet}
                title={`Tours from ${meta.name}`}
                href={`/tours/${id}`}
                image={{ src: meta.image, alt: `${meta.name}, Morocco` }}
                footLeft={`${TOURS.filter((t) => t.city === id).length} itineraries`}
              />
            ))}
          </Wall>
        </div>
      </section>
    </main>
  );
}
