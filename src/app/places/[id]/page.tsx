import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Plane, Eyebrow, PlaneTitle, Blurb, Ledger, Opening } from "@/components/plane/Plane";
import Card from "@/components/plane/Card";
import RouteMap, { labelFor } from "@/components/route/RouteMap";
import { PLACES, PLACES_BY_ID, REGIONS } from "@/data/places";
import { EXCURSIONS } from "@/data/excursions";
import { placesByReach, tripsForPlace, grandTraverseIncludes, CITY_META, GRAND_TRAVERSE } from "@/lib/catalogue";
import { routesThrough, routeById, routeSummary } from "@/lib/routes";
import { SITE_URL } from "@/data/site";
import { plainName, imperial } from "@/data/plain";
import { Words } from "@/components/plain/Plain";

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

/** Which day of a route first reaches a place, counting from 1. */
function dayReached(routeId: string, placeId: string): number | null {
  const r = routeById(routeId);
  if (!r) return null;
  const at = r.stops.indexOf(placeId);
  if (at < 0) return null;
  const d = r.dayEnds.findIndex((end) => end >= at);
  return d < 0 ? null : d + 1;
}

/**
 * The place → itineraries inversion. The page that turns a browse into a
 * shortlist, and the strongest organic surface we have: people search "Erg
 * Chebbi tour", not "Moroccan Mirage". The map shows the place lit, with every
 * route that passes through it.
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
  const through = routesThrough(id);
  const excursion = EXCURSIONS.find((e) => e.id === id);
  // A day trip is a line from where it leaves (the excursions leave Marrakech
  // unless the title says otherwise) to the place and back.
  const dayLine = place.dayTrip ? [{ id: `day-${id}`, stops: ["marrakech", id], tone: "hot" as const, weight: 3 }] : [];
  const lines = through.length
    ? through.map((r) => ({ id: r.id, stops: r.stops, tone: "hot" as const, weight: 2 }))
    : dayLine;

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

      <header className="place-head">
        <Plane>
          <Eyebrow>
            <Link href="/places" className="plane__link">
              Places
            </Link>
            <span className="eyebrow__sep">/ {REGIONS[place.region]}</span>
          </Eyebrow>
          <PlaneTitle as="h1">{place.name}</PlaneTitle>
          <p className="place-head__plain rise">{plainName(place.id)}</p>
          <Blurb>{imperial(place.blurb)}</Blurb>
          <Ledger
            entries={[
              {
                label: place.dayTrip ? "Trip type" : "Goes there",
                value: place.dayTrip ? "Day trip, back by evening" : `${reach.trips} of our trips`,
              },
              { label: "Part of the country", value: REGIONS[place.region] },
              ...(onSignature ? [{ label: "On the signature", value: "The Grand Traverse" }] : []),
            ]}
          />
        </Plane>
        <div className="place-head__map">
          <RouteMap
            lines={lines}
            focus={id}
            labels={[...new Set([id, ...lines.flatMap((l) => l.stops)])]}
            draw="reveal"
            label={
              through.length
                ? `Map: ${through.length} routes pass through ${place.name}`
                : `Map: ${place.name}, a day out from Marrakech`
            }
            className="rmap--focus"
          />
          <p className="place-head__key">
            {through.length
              ? `${through.length} ${through.length === 1 ? "route passes" : "routes pass"} through ${labelFor(id)}`
              : `${labelFor(id)} — out and back in a day`}
          </p>
        </div>
      </header>

      <Plane className="place-photo">
        <Opening src={place.image.src} alt={place.image.alt} caption={`${place.name}, Morocco`} flag={place.placeholder} priority />
      </Plane>

      {/* The inversion */}
      <Plane alt>
        <Eyebrow>Which trips go here</Eyebrow>
        <PlaneTitle as="h2">
          {total > 0 ? `${total} of our trips go to ${place.name}` : `${place.name} is a day trip`}
        </PlaneTitle>

        {(onSignature || trips.length > 0) && (
          <ul className="listing rows">
            {onSignature && (
              <li>
                <Link href="/tours/the-grand-traverse" className="trip-row trip-row--sig rise">
                  <span className="trip-row__d">
                    {GRAND_TRAVERSE.days}D / {GRAND_TRAVERSE.nights}N
                  </span>
                  <span className="trip-row__t">{GRAND_TRAVERSE.name}</span>
                  <span className="trip-row__m">
                    {dayReached("grand-traverse", id) ? `Day ${dayReached("grand-traverse", id)}` : "On the route"}
                  </span>
                  <span className="trip-row__m trip-row__price">
                    US${GRAND_TRAVERSE.priceFrom.toLocaleString("en-US")} per person · {GRAND_TRAVERSE.dates}
                  </span>
                </Link>
              </li>
            )}
            {trips.map((t) => {
              const day = dayReached(t.id, id);
              return (
                <li key={t.id}>
                  <Link href={`/tours/${t.city}/${t.id}`} className="trip-row rise">
                    <span className="trip-row__d">
                      {t.days}D / {t.nights}N
                    </span>
                    <span className="trip-row__t">{t.title}</span>
                    <span className="trip-row__m">{day ? `Day ${day}` : routeSummary(routeById(t.id)!.stops, 3)}</span>
                    <span className="trip-row__m">Start in {CITY_META[t.city].name} · priced for your group</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        {total === 0 && (
          <Blurb>{place.name} is a single-day escape rather than a stop on a multi-day route.</Blurb>
        )}

        <p className="rise cta-row">
          {excursion && (
            <Link href={`/excursions/${excursion.id}`} className="plane__cta">
              See the day trip
            </Link>
          )}
          <Link href="/contact" className="plane__cta">
            Ask about {place.name}
          </Link>
        </p>
        <Words from={[place.blurb]} />
      </Plane>

      {neighbours.length > 0 && (
        <section className="more">
          <Plane>
            <Eyebrow>Nearby in {REGIONS[place.region]}</Eyebrow>
          </Plane>
          <ul className="card-grid card-grid--3 listing">
            {neighbours.map((p) => (
              <li key={p.id}>
                <Card
                  href={`/places/${p.id}`}
                  image={p.image}
                  eyebrow={plainName(p.id)}
                  title={p.name}
                  meta={`On ${p.trips} of our trips`}
                  flag={p.placeholder}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
