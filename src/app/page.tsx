import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Pair, Plane, Eyebrow, PlaneTitle, Blurb, Ledger, Opening } from "@/components/plane/Plane";
import { CoverageMeter } from "@/components/plane/CoverageMeter";
import { homepagePlaces, coverage, REGIONS, GRAND_TRAVERSE, CITY_META } from "@/lib/catalogue";
import { TOURS, CITY_IDS } from "@/data/tours";
import { EXCURSIONS } from "@/data/excursions";
import { PLACES } from "@/data/places";
import { SITE_URL, BRAND } from "@/data/site";

export const metadata: Metadata = {
  title: "Private journeys the length of Morocco",
  description:
    "Twenty-three private, chauffeured itineraries across Morocco — the Sahara, the gorges, the Atlas and the imperial cities, one driver from start to finish.",
  alternates: { canonical: "/" },
};

/**
 * A front page routes; it does not exhaust a category. Each section is a taste of
 * one part of the site with a way through to it — two or three items at most —
 * and the section forms deliberately differ so the page reads faster and more
 * varied than any subpage. The full plane-and-opening treatment lives on /places.
 */
export default function Home() {
  const places = homepagePlaces().slice(0, 3);
  const signatureTrips = TOURS.filter((t) => [8, 10, 12].includes(t.days)).slice(0, 3);
  const dayTrips = EXCURSIONS.slice(0, 2);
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

      {/* One statement, full height. */}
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
            <i aria-hidden style={{ fontStyle: "normal" }}>✦</i>
            {BRAND.city} — {BRAND.est}
          </p>
          <h1 className="hero__title">Moroccan Mirage</h1>
          <p className="hero__sub">
            Private journeys the length of Morocco — the Sahara, the gorges, the Atlas and the
            imperial cities, one driver from start to finish.
          </p>
          <p style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginTop: "6px" }}>
            <Link href="/tours" className="plane__cta plane__cta--light">
              See the itineraries
            </Link>
            <Link href="/customize" className="plane__cta plane__cta--light">
              Plan your own
            </Link>
          </p>
        </div>
      </header>

      {/* ── Places — a taste, three of twenty-one ── */}
      <Plane>
        <Eyebrow>Start from a place</Eyebrow>
        <PlaneTitle as="h2">Morocco, place by place</PlaneTitle>
        <Blurb>
          Every place we go is a real stop on real routes, and the figure beside each one is how
          many of our trips reach it. Pick a place and the itineraries follow.
        </Blurb>
      </Plane>

      <div className="strip">
        {places.map((p) => (
          <Link key={p.id} href={`/places/${p.id}`} className="strip__card rise">
            <span className="strip__img">
              <Image src={p.image.src} alt={p.image.alt} width={900} height={600} sizes="(min-width:900px) 32vw, 92vw" />
              {p.placeholder && <span className="opening__flag">Placeholder</span>}
            </span>
            <span className="strip__meta">
              <span className="strip__eyebrow">{REGIONS[p.region]}</span>
              <span className="strip__title">{p.name}</span>
              <span className="strip__note">In {p.trips} itineraries</span>
            </span>
          </Link>
        ))}
      </div>
      <Plane>
        <p className="rise">
          <Link href="/places" className="plane__cta">
            All {PLACES.length} places
          </Link>
        </p>
      </Plane>

      {/* ── The signature — the only priced trip, given a full pair ── */}
      <Pair
        alt
        eyebrow="Signature · fixed departure"
        title={GRAND_TRAVERSE.name}
        href="/tours/the-grand-traverse"
        blurb={GRAND_TRAVERSE.subtitle}
        ledger={[
          { label: "Departs", value: GRAND_TRAVERSE.dates },
          { label: "Duration", value: `${GRAND_TRAVERSE.days} days / ${GRAND_TRAVERSE.nights} nights` },
          { label: "Price", value: `$${GRAND_TRAVERSE.priceFrom.toLocaleString("en-US")} per person · final` },
        ]}
        image={{ src: GRAND_TRAVERSE.hero, alt: "The Grand Traverse route across Morocco" }}
        caption="The only itinerary on the site with a published price"
        placeholder
        action="See the twelve days"
      />

      {/* ── Itineraries — a list, not cards; different shape on purpose ── */}
      <Plane>
        <Eyebrow>Or start from a trip</Eyebrow>
        <PlaneTitle as="h2">{TOURS.length + 1} private itineraries</PlaneTitle>
        <Blurb>
          Three to fifteen days, from four departure cities. Every route is private and chauffeured
          end to end — you are not handed between operators.
        </Blurb>
        <ul className="listing rise" style={{ borderTop: "1px solid var(--bone-line)" }}>
          {signatureTrips.map((t) => (
            <li key={t.id} style={{ borderBottom: "1px solid var(--bone-line)" }}>
              <Link href={`/tours/${t.city}/${t.id}`} className="trip-row">
                <span className="trip-row__d">{t.days}D / {t.nights}N</span>
                <span className="trip-row__t">{t.title}</span>
                <span className="trip-row__m">from {CITY_META[t.city].name}</span>
                <span className="trip-row__m">Quote on enquiry</span>
              </Link>
            </li>
          ))}
        </ul>
        <Ledger
          entries={CITY_IDS.map((id) => ({
            label: CITY_META[id].name,
            value: `${TOURS.filter((t) => t.city === id).length} itineraries`,
          }))}
        />
        <p className="rise">
          <Link href="/tours" className="plane__cta">
            Every itinerary
          </Link>
        </p>
      </Plane>

      {/* ── Day trips — two, small ── */}
      <div className="strip strip--2">
        {dayTrips.map((e) => (
          <Link key={e.id} href={`/excursions/${e.id}`} className="strip__card rise">
            <span className="strip__img">
              <Image src={e.image} alt={e.title} width={900} height={600} sizes="(min-width:900px) 48vw, 92vw" />
            </span>
            <span className="strip__meta">
              <span className="strip__eyebrow">Day trip · {e.duration}</span>
              <span className="strip__title">{e.location}</span>
              <span className="strip__note">{e.blurb}</span>
            </span>
          </Link>
        ))}
      </div>
      <Plane>
        <p className="rise">
          <Link href="/excursions" className="plane__cta">
            All {EXCURSIONS.length} day trips
          </Link>
        </p>
      </Plane>

      {/* ── Customize ── */}
      <div className="pair pair--alt">
        <Plane>
          <Eyebrow>Nothing quite right?</Eyebrow>
          <PlaneTitle as="h2">Plan your own route</PlaneTitle>
          <Blurb>
            Six questions — how long you have, where you land, which regions, what pace, which
            season, how many of you — and we come back with a written itinerary and a price.
          </Blurb>
          <p className="rise">
            <Link href="/customize" className="plane__cta">
              Start planning
            </Link>
          </p>
        </Plane>
      </div>

      {/* ── About — trust, and the honest state of the catalogue ── */}
      <Plane>
        <Eyebrow>Who you travel with</Eyebrow>
        <PlaneTitle as="h2">A small operator in Marrakech</PlaneTitle>
        <Blurb>
          Running since 2018. You should know who receives your deposit, who meets you at arrivals
          and what happens if something goes wrong — so that is all on one page, including what we
          have not finished documenting yet.
        </Blurb>
        <div className="rise" style={{ maxWidth: "760px" }}>
          <CoverageMeter metrics={metrics} />
        </div>
        <p className="rise" style={{ display: "flex", flexWrap: "wrap", gap: "14px" }}>
          <Link href="/about" className="plane__cta">
            About us
          </Link>
          <Link href="/contact" className="plane__cta">
            Enquire
          </Link>
        </p>
      </Plane>
    </main>
  );
}
