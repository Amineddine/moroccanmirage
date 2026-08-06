import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pair, Plane, Eyebrow, PlaneTitle, Blurb, Ledger, Opening } from "@/components/plane/Plane";
import { TOURS, CITY_META, INCLUDED, EXCLUDED, type CityId } from "@/data/tours";
import { enrichDay } from "@/data/itinerary-scenes";
import { placesInDay, REGIONS, type RegionId } from "@/data/places";
import { SITE_URL } from "@/data/site";

export function generateStaticParams() {
  return TOURS.map((t) => ({ city: t.city, tourId: t.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string; tourId: string }>;
}): Promise<Metadata> {
  const { tourId } = await params;
  const tour = TOURS.find((t) => t.id === tourId);
  if (!tour) return {};
  return {
    title: tour.title,
    description: tour.summary,
    alternates: { canonical: `/tours/${tour.city}/${tour.id}` },
    openGraph: { title: `${tour.title} — Moroccan Mirage`, description: tour.tagline, images: [{ url: tour.hero }] },
  };
}

/** An itinerary is read in sequence, so each day is its own plane and opening. */
export default async function TourPage({
  params,
}: {
  params: Promise<{ city: string; tourId: string }>;
}) {
  const { tourId } = await params;
  const tour = TOURS.find((t) => t.id === tourId);
  if (!tour) notFound();

  const city = CITY_META[tour.city as CityId];
  const days = tour.itinerary.map(enrichDay);
  const regions = new Set<RegionId>();
  const places = new Map<string, string>();
  for (const d of days) {
    for (const p of placesInDay(d.title, undefined, d.highlights)) {
      regions.add(p.region);
      places.set(p.id, p.name);
    }
  }
  const related = TOURS.filter((t) => t.city === tour.city && t.id !== tour.id).slice(0, 2);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: tour.title,
    description: tour.summary,
    url: `${SITE_URL}/tours/${tour.city}/${tour.id}`,
    itinerary: {
      "@type": "ItemList",
      numberOfItems: days.length,
      itemListElement: days.map((d) => ({ "@type": "ListItem", position: d.day, name: d.title })),
    },
    provider: { "@type": "TravelAgency", name: "Moroccan Mirage", url: SITE_URL },
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="pair">
        <Plane>
          <Eyebrow>
            <Link href={`/tours/${tour.city}`} className="plane__link">
              From {city.name}
            </Link>
            <span style={{ opacity: 0.6 }}>/ {tour.days} days</span>
          </Eyebrow>
          <PlaneTitle as="h1">{tour.title}</PlaneTitle>
          <Blurb>{tour.summary}</Blurb>
          <Ledger
            entries={[
              { label: "Duration", value: `${tour.days} days / ${tour.nights} nights` },
              { label: "Route", value: `${tour.start} → ${tour.end}` },
              {
                label: "Crosses",
                value: [...regions].map((r) => REGIONS[r].replace(/^The /, "")).join(" · ") || "—",
              },
              { label: "Price", value: "Quote on enquiry" },
            ]}
          />
          <p className="rise">
            <Link href="/contact" className="plane__cta">
              Request a quote
            </Link>
          </p>
        </Plane>
        <Opening
          src={tour.hero}
          alt={tour.title}
          caption={`${tour.days} days from ${city.name}`}
          placeholder
          priority
        />
      </div>

      {days.map((d, i) => (
        <Pair
          key={d.day}
          alt={i % 2 === 1}
          eyebrow={`Day ${String(d.day).padStart(2, "0")}`}
          title={d.title}
          blurb={d.description}
          ledger={[
            { label: "Drive", value: d.drive ?? "—" },
            { label: "Night", value: "not supplied", missing: true },
            { label: "Highlights", value: (d.highlights ?? []).slice(0, 2).join(" · ") || "—" },
          ]}
          image={d.image!}
          caption={`Day ${d.day} — ${d.title}`}
          placeholder
        />
      ))}

      <Plane>
        <Eyebrow>Included</Eyebrow>
        <PlaneTitle as="h2">What the price covers</PlaneTitle>
        <ul className="spec rise">
          {INCLUDED.map((x) => (
            <li key={x} className="spec__in">{x}</li>
          ))}
          {EXCLUDED.map((x) => (
            <li key={x} className="spec__out">{x}</li>
          ))}
        </ul>
        <div className="awaiting rise">
          <span className="awaiting__l">Awaiting client — per-itinerary inclusions</span>
          <p>
            This list is shared across all {TOURS.length} city itineraries, so it can promise
            things this particular route does not do. Per-tour inclusions are the next data we need.
          </p>
        </div>
        <p className="rise mono-note" style={{ textTransform: "none", letterSpacing: ".04em" }}>
          Drive figures are good-faith route approximations, not measured door-to-door times, and
          accommodation for this itinerary has not yet been published.
        </p>
      </Plane>

      {places.size > 0 && (
        <Plane alt>
          <Eyebrow>Places on this route</Eyebrow>
          <PlaneTitle as="h2">Where it reaches</PlaneTitle>
          <p className="rise" style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            {[...places.entries()].map(([id, name]) => (
              <Link key={id} href={`/places/${id}`} className="filter-chip">
                {name}
              </Link>
            ))}
          </p>
        </Plane>
      )}

      {related.map((t, i) => (
        <Pair
          key={t.id}
          alt={i % 2 === 0}
          eyebrow={`Also from ${city.name}`}
          title={t.title}
          href={`/tours/${t.city}/${t.id}`}
          blurb={t.tagline}
          ledger={[{ label: "Duration", value: `${t.days} days / ${t.nights} nights` }]}
          image={{ src: t.image, alt: t.title }}
          caption={`${t.days} days from ${city.name}`}
          action="See the day-by-day"
        />
      ))}
    </main>
  );
}
