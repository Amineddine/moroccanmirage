import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pair, Plane, Eyebrow, PlaneTitle, Blurb, Ledger, Opening } from "@/components/plane/Plane";
import { PLACES, PLACES_BY_ID, REGIONS } from "@/data/places";
import {
  placesByReach,
  tripsForPlace,
  grandTraverseIncludes,
  CITY_META,
  GRAND_TRAVERSE,
} from "@/lib/catalogue";
import { SITE_URL } from "@/data/site";

export function generateStaticParams() {
  return PLACES.map((p) => ({ id: p.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const place = PLACES_BY_ID[id];
  if (!place) return {};
  return {
    title: place.name,
    description: place.blurb,
    alternates: { canonical: `/places/${place.id}` },
    openGraph: {
      title: `${place.name} — Moroccan Mirage`,
      description: place.blurb,
      images: [{ url: place.image.src, alt: place.image.alt }],
    },
  };
}

/**
 * The place → itineraries inversion. The page that turns a browse into a shortlist,
 * and the strongest organic surface we have: people search "Erg Chebbi tour", not
 * "Moroccan Mirage".
 */
export default async function PlacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const place = PLACES_BY_ID[id];
  if (!place) notFound();

  const reach = placesByReach().find((p) => p.id === id)!;
  const trips = tripsForPlace(id);
  const onSignature = grandTraverseIncludes(id);
  const total = trips.length + (onSignature ? 1 : 0);
  const neighbours = placesByReach()
    .filter((p) => p.region === place.region && p.id !== id && !p.dayTrip)
    .slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristAttraction",
    name: place.name,
    description: place.blurb,
    url: `${SITE_URL}/places/${place.id}`,
    image: `${SITE_URL}${place.image.src}`,
    address: { "@type": "PostalAddress", addressCountry: "MA" },
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="pair">
        <Plane>
          <Eyebrow>
            <Link href="/places" className="plane__link">
              Places
            </Link>
            <span style={{ opacity: 0.6 }}>/ {REGIONS[place.region]}</span>
          </Eyebrow>
          <PlaneTitle as="h1">{place.name}</PlaneTitle>
          <Blurb>{place.blurb}</Blurb>
          <Ledger
            entries={[
              {
                label: place.dayTrip ? "Format" : "Reached by",
                value: place.dayTrip ? "Single-day escape" : `${reach.trips} itineraries`,
              },
              { label: "Region", value: REGIONS[place.region] },
              {
                label: "On the signature",
                value: onSignature ? "The Grand Traverse" : "not on this route",
                missing: !onSignature,
              },
            ]}
          />
        </Plane>
        <Opening
          src={place.image.src}
          alt={place.image.alt}
          caption={`${place.name}, Morocco`}
          placeholder={place.placeholder}
          priority
        />
      </div>

      {/* The inversion */}
      <Plane alt>
        <Eyebrow>Which trips go here</Eyebrow>
        <PlaneTitle as="h2">
          {total > 0 ? `${total} itineraries include ${place.name}` : `${place.name} is a day trip`}
        </PlaneTitle>

        {onSignature && (
          <p className="rise plane__blurb">
            Including the signature — <strong>{GRAND_TRAVERSE.name}</strong>, twelve days at $
            {GRAND_TRAVERSE.priceFrom.toLocaleString("en-US")} per person, departing{" "}
            {GRAND_TRAVERSE.dates}.
          </p>
        )}

        {trips.length > 0 && (
          <ul className="listing rise" style={{ borderTop: "1px solid var(--bone-line)" }}>
            {trips.map((t) => (
              <li key={t.id} style={{ borderBottom: "1px solid var(--bone-line)" }}>
                <Link href={`/tours/${t.city}/${t.id}`} className="trip-row">
                  <span className="trip-row__d">
                    {t.days}D / {t.nights}N
                  </span>
                  <span className="trip-row__t">{t.title}</span>
                  <span className="trip-row__m">from {CITY_META[t.city].name}</span>
                  <span className="trip-row__m">Quote on enquiry</span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {total === 0 && (
          <Blurb>
            {place.name} is a single-day escape rather than a stop on a multi-day route.
          </Blurb>
        )}

        <p className="rise" style={{ display: "flex", flexWrap: "wrap", gap: "14px" }}>
          {onSignature && (
            <Link href="/tours/the-grand-traverse" className="plane__cta">
              The Grand Traverse
            </Link>
          )}
          <Link href="/contact" className="plane__cta">
            Ask about {place.name}
          </Link>
        </p>
      </Plane>

      {/* Neighbours */}
      {neighbours.map((p, i) => (
        <Pair
          key={p.id}
          alt={i % 2 === 0}
          eyebrow={`Nearby in ${REGIONS[p.region]}`}
          title={p.name}
          href={`/places/${p.id}`}
          blurb={p.blurb}
          ledger={[{ label: "Reached by", value: `${p.trips} itineraries` }]}
          image={p.image}
          caption={`${p.name}, Morocco`}
          placeholder={p.placeholder}
          action={`See the ${p.trips} itineraries`}
        />
      ))}
    </main>
  );
}
