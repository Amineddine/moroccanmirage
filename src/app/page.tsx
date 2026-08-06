import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Pair, Plane, Eyebrow, PlaneTitle, Blurb, Ledger } from "@/components/plane/Plane";
import { CoverageMeter } from "@/components/wall/Wall";
import { homepagePlaces, coverage, REGIONS, GRAND_TRAVERSE, CITY_META } from "@/lib/catalogue";
import { TOURS } from "@/data/tours";
import { PLACES } from "@/data/places";
import { SITE_URL, BRAND } from "@/data/site";

export const metadata: Metadata = {
  title: "Morocco, place by place",
  description:
    "Twenty-three private itineraries across Morocco, built day by day from the Sahara to the imperial cities. See where each trip actually goes before you ask for a quote.",
  alternates: { canonical: "/" },
};

export default function Home() {
  const places = homepagePlaces();
  const metrics = coverage().filter((m) => m.label !== "Real photographs");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: BRAND.name,
    url: SITE_URL,
    description: "Private, chauffeured travel across Morocco — 23 itineraries.",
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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* One full-bleed statement, then you scroll into everything else. */}
      <header className="hero">
        <Image
          src="/dades.png"
          alt="The Dades Valley in southern Morocco, eroded rock above a green valley floor"
          fill
          priority
          sizes="100vw"
          className="hero__img"
        />
        <div aria-hidden className="hero__scrim" />
        <div className="hero__inner">
          <p className="hero__eyebrow">
            <i aria-hidden style={{ fontStyle: "normal" }}>
              ✦
            </i>
            {BRAND.city} — {BRAND.est}
          </p>
          <h1 className="hero__title">Moroccan Mirage</h1>
          <p className="hero__sub">
            Private journeys the length of Morocco — the Sahara, the gorges, the Atlas and the
            imperial cities, one driver from start to finish.
          </p>
        </div>
      </header>

      {/* What the catalogue actually is */}
      <Plane>
        <Eyebrow>The catalogue</Eyebrow>
        <PlaneTitle as="h2">Morocco, place by place</PlaneTitle>
        <Blurb>
          {TOURS.length + 1} private itineraries, built day by day. Every place below is a real
          stop on real routes, and the figure beside each one is how many of our trips actually
          reach it. Start from a place rather than a brochure.
        </Blurb>
        <div className="rise" style={{ maxWidth: "760px" }}>
          <CoverageMeter metrics={metrics} />
        </div>
      </Plane>

      {/* The signature — the only priced trip on the site */}
      <Pair
        alt
        priority
        eyebrow="Signature · fixed departure"
        title={GRAND_TRAVERSE.name}
        href="/tours/the-grand-traverse"
        blurb={GRAND_TRAVERSE.subtitle}
        ledger={[
          { label: "Departs", value: GRAND_TRAVERSE.dates },
          { label: "Duration", value: `${GRAND_TRAVERSE.days} days / ${GRAND_TRAVERSE.nights} nights` },
          { label: "Route", value: `${GRAND_TRAVERSE.start} → ${GRAND_TRAVERSE.end} · ${GRAND_TRAVERSE.distanceMi} mi` },
          { label: "Price", value: `$${GRAND_TRAVERSE.priceFrom.toLocaleString("en-US")} per person · final` },
        ]}
        image={{ src: GRAND_TRAVERSE.hero, alt: "The Grand Traverse route across Morocco" }}
        caption="The Grand Traverse — the only itinerary with a published price"
        placeholder
        action="See the twelve days"
      />

      {/* The places */}
      {places.map((p, i) => (
        <Pair
          key={p.id}
          alt={i % 2 === 1}
          eyebrow={REGIONS[p.region]}
          title={p.name}
          href={`/places/${p.id}`}
          blurb={p.blurb}
          ledger={[
            { label: "Reached by", value: `${p.trips} itineraries` },
            { label: "Region", value: REGIONS[p.region] },
          ]}
          image={p.image}
          caption={`${p.name}, Morocco`}
          placeholder={p.placeholder}
          action={`See the ${p.trips} itineraries`}
        />
      ))}

      {/* Ways in */}
      <Plane alt>
        <Eyebrow>Or start from where you land</Eyebrow>
        <PlaneTitle as="h2">Four departure cities</PlaneTitle>
        <Ledger
          entries={Object.entries(CITY_META).map(([id, meta]) => ({
            label: meta.name,
            value: `${TOURS.filter((t) => t.city === id).length} itineraries`,
          }))}
        />
        <p className="rise" style={{ display: "flex", flexWrap: "wrap", gap: "14px" }}>
          <Link href="/tours" className="plane__cta">
            Every itinerary
          </Link>
          <Link href="/places" className="plane__cta">
            All {PLACES.length} places
          </Link>
          <Link href="/customize" className="plane__cta">
            Plan your own
          </Link>
        </p>
      </Plane>
    </main>
  );
}
