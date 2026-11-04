import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Plane, Eyebrow, PlaneTitle, Blurb, Ledger, Opening, isGenerated } from "@/components/plane/Plane";
import Logbook from "@/components/route/Logbook";
import { TOURS, CITY_META, INCLUDED, EXCLUDED, type CityId } from "@/data/tours";
import { enrichDay } from "@/data/itinerary-scenes";
import { placesInDay, REGIONS, type RegionId } from "@/data/places";
import { routeById, routeSummary } from "@/lib/routes";
import { SITE_URL } from "@/data/site";
import { AIRPORTS, imperial } from "@/data/plain";
import { Words, Faq, SITE_FAQ } from "@/components/plain/Plain";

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
    description: imperial(tour.summary),
    alternates: { canonical: `/tours/${tour.city}/${tour.id}` },
    openGraph: { title: `${tour.title} — Moroccan Mirage`, description: tour.tagline, images: [{ url: tour.hero }] },
  };
}

/** An itinerary is read in sequence: a logbook of days beside the route it draws. */
export default async function TourPage({
  params,
}: {
  params: Promise<{ city: string; tourId: string }>;
}) {
  const { city: cityParam, tourId } = await params;
  const tour = TOURS.find((t) => t.id === tourId);
  if (!tour || tour.city !== cityParam) notFound();

  const city = CITY_META[tour.city as CityId];
  const route = routeById(tour.id)!;
  const days = tour.itinerary.map(enrichDay);
  const regions = new Set<RegionId>();
  const places = new Map<string, string>();
  for (const d of days) {
    for (const p of placesInDay(d.title, undefined, d.highlights)) {
      regions.add(p.region);
      places.set(p.id, p.name);
    }
  }
  const related = TOURS.filter((t) => t.city === tour.city && t.id !== tour.id).slice(0, 3);
  const generatedDays = days.filter((d) => d.image && isGenerated(d.image.src)).length;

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

      <header className="it-head">
        <Plane>
          <Eyebrow>
            <Link href={`/tours/${tour.city}`} className="plane__link">
              From {city.name}
            </Link>
            <span className="eyebrow__sep">/ {tour.days} days</span>
          </Eyebrow>
          <PlaneTitle as="h1">{tour.title}</PlaneTitle>
          <p className="place-head__plain rise">
            {tour.days} days, private, with the same driver throughout. Starts and ends at{" "}
            {AIRPORTS[tour.city as CityId].name} ({AIRPORTS[tour.city as CityId].code}).
          </p>
          <Blurb>{imperial(tour.summary)}</Blurb>
          <Ledger
            entries={[
              { label: "How long", value: `${tour.days} days / ${tour.nights} nights` },
              { label: "The route", value: routeSummary(route.stops) },
              {
                label: "You'll see",
                value: [...regions].map((r) => REGIONS[r].replace(/^The /, "")).join(" · ") || "—",
              },
              { label: "Price", value: "Priced for your group" },
            ]}
          />
          <p className="rise cta-row">
            <Link href="/contact" className="plane__cta">
              Get a price for these dates
            </Link>
            <a href="#days" className="plane__cta" data-no-horizon>
              Read the {tour.days} days
            </a>
          </p>
        </Plane>
        <Opening
          src={tour.hero}
          alt={tour.title}
          caption={`${tour.days} days from ${city.name}`}
          flag={isGenerated(tour.hero)}
          priority
        />
      </header>

      <Logbook
        id="days"
        route={route}
        label={`Map of the route: ${routeSummary(route.stops, 12)}`}
        days={days.map((d) => ({
          day: d.day,
          eyebrow: `Day ${String(d.day).padStart(2, "0")}${d.drive ? ` · ${imperial(d.drive)}` : ""}`,
          title: d.title,
          body: imperial(d.description),
          ledger: (d.highlights ?? []).length
            ? [{ label: "Highlights", value: (d.highlights ?? []).slice(0, 4).join(" · ") }]
            : [],
          image: d.image,
          flag: d.image ? isGenerated(d.image.src) : false,
        }))}
      />
      {generatedDays > 0 && (
        <p className="log__declare">
          {generatedDays} of the {days.length} day photographs here are generated stand-ins, marked
          on the picture itself, until we have real photography of these places. We would rather
          say so than pass one off as the other.
        </p>
      )}

      <Plane className="spec-plane">
        <Eyebrow>Included</Eyebrow>
        <PlaneTitle as="h2">What the price covers</PlaneTitle>
        <Blurb>
          International flights are not included — everything inside Morocco is. You pay nothing
          until you have this trip in writing with a price on it.
        </Blurb>
        <ul className="spec rise">
          {INCLUDED.map((x) => (
            <li key={x} className="spec__in">{x}</li>
          ))}
          {EXCLUDED.map((x) => (
            <li key={x} className="spec__out">{x}</li>
          ))}
        </ul>
        <p className="rise cta-row">
          <Link href="/contact" className="plane__cta">
            Get a price for these dates
          </Link>
          <Link href="/customize" className="plane__cta">
            Change the route
          </Link>
        </p>
      </Plane>

      <Plane className="qa">
        <Eyebrow>Questions</Eyebrow>
        <PlaneTitle as="h2">Before you write in</PlaneTitle>
        <Faq items={SITE_FAQ.slice(0, 6)} id={`faq-${tour.id}`} />
        <Words from={[tour.summary, ...days.map((d) => d.description)]} />
      </Plane>

      {places.size > 0 && (
        <Plane alt>
          <Eyebrow>Places on this route</Eyebrow>
          <p className="rise chip-row">
            {[...places.entries()].map(([id, name]) => (
              <Link key={id} href={`/places/${id}`} className="filter-chip">
                {name}
              </Link>
            ))}
          </p>
        </Plane>
      )}

      {related.length > 0 && (
        <Plane>
          <Eyebrow>Also from {city.name}</Eyebrow>
          <ul className="listing rows">
            {related.map((t) => (
              <li key={t.id}>
                <Link href={`/tours/${t.city}/${t.id}`} className="trip-row rise">
                  <span className="trip-row__d">
                    {t.days}D / {t.nights}N
                  </span>
                  <span className="trip-row__t">{t.title}</span>
                  <span className="trip-row__m">{routeSummary(routeById(t.id)!.stops, 3)}</span>
                  <span className="trip-row__m">Priced for your group</span>
                </Link>
              </li>
            ))}
          </ul>
        </Plane>
      )}
    </main>
  );
}
