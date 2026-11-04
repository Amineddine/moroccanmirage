import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHead from "@/components/fs/PageHead";
import Sign from "@/components/fs/Sign";
import { PhotoBox, Plate } from "@/components/fs/Media";
import { Board, Faq, JsonLd, RouteLine, TripList, Words } from "@/components/fs/Blocks";
import { Btn, WhatsApp } from "@/components/fs/Btn";
import { TOURS, CITY_META, INCLUDED, EXCLUDED, type CityId } from "@/data/tours";
import { enrichDay } from "@/data/itinerary-scenes";
import { placesInDay, REGIONS, type RegionId } from "@/data/places";
import { SITE_URL } from "@/data/site";
import { AIRPORTS, imperial } from "@/data/plain";
import { SITE_FAQ } from "@/data/faq";
import { tripName } from "@/data/names";
import { routeById, routeSummary } from "@/lib/routes";
import { tripRows } from "@/lib/rows";
import { dayPhoto, leadPhoto } from "@/lib/photos";
import { quoteHref } from "@/lib/contact";

export function generateStaticParams() {
  return TOURS.map((t) => ({ city: t.city, tourId: t.id }));
}

const clip = (s: string, n = 155) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n - 1)).replace(/[,;—–-]\s*$/, "") + "…");

export async function generateMetadata({ params }: { params: Promise<{ city: string; tourId: string }> }): Promise<Metadata> {
  const { tourId } = await params;
  const tour = TOURS.find((t) => t.id === tourId);
  if (!tour) return {};
  return {
    title: tour.title,
    description: clip(`${tour.days}-day private tour from ${CITY_META[tour.city].name}. ${imperial(tour.summary)}`),
    alternates: { canonical: `/tours/${tour.city}/${tour.id}` },
  };
}

export default async function TourPage({ params }: { params: Promise<{ city: string; tourId: string }> }) {
  const { city: cityParam, tourId } = await params;
  const tour = TOURS.find((t) => t.id === tourId);
  if (!tour || tour.city !== cityParam) notFound();

  const city = CITY_META[tour.city as CityId];
  const air = AIRPORTS[tour.city];
  const route = routeById(tour.id)!;
  const name = tripName(tour.id, tour.title);
  const days = tour.itinerary.map(enrichDay);
  const regions = new Set<RegionId>();
  const places = new Map<string, string>();
  for (const d of days) for (const p of placesInDay(d.title, undefined, d.highlights)) (regions.add(p.region), places.set(p.id, p.name));
  const hero = leadPhoto(route.stops, tour.id);
  const used = new Set<string>(hero ? [hero.src] : []);
  const related = tripRows([...TOURS.filter((t) => t.city === tour.city && t.id !== tour.id).slice(0, 4)].map((t) => routeById(t.id)!));
  const faq = SITE_FAQ.slice(0, 6);
  const wa = `Hello, I'm interested in "${name}" (${tour.days} days from ${city.name}).`;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TouristTrip",
          name: tour.title,
          description: tour.summary,
          url: `${SITE_URL}/tours/${tour.city}/${tour.id}`,
          ...(hero ? { image: `${SITE_URL}${encodeURI(hero.src)}` } : {}),
          touristType: "Private, chauffeured",
          itinerary: {
            "@type": "ItemList",
            numberOfItems: days.length,
            itemListElement: days.map((d) => ({ "@type": "ListItem", position: d.day, name: d.title })),
          },
          provider: { "@id": `${SITE_URL}/#agency` },
        }}
      />
      <PageHead
        crumbs={[
          { name: "Tours", href: "/tours" },
          { name: city.name, href: `/tours/${tour.city}` },
          { name: `${tour.days} days`, href: `/tours/${tour.city}/${tour.id}` },
        ]}
        label={`${tour.days}-day private tour from ${city.name}`}
        title={name}
        size={name.length > 22 ? "long" : "xl"}
        lead={tour.tagline}
        media={
          hero ? (
            <PhotoBox p={hero} priority sizes="(min-width: 960px) 56vw, 92vw" />
          ) : (
            <Plate id={route.stops[1] ?? tour.city} name={name} kicker={`${tour.days} days`} />
          )
        }
      >
        <Board
          items={[
            { k: "How long", v: `${tour.days} days, ${tour.nights} nights` },
            { k: "Starts", v: `${air.name} (${air.code}) — your driver meets you inside arrivals` },
            { k: "The route", v: routeSummary(route.stops) },
            { k: "You'll see", v: [...regions].map((r) => REGIONS[r].replace(/^The /, "")).join(" · ") || "—" },
            { k: "Price", v: "Priced for your group, in writing within 24 hours" },
          ]}
        />
        <div className="row">
          <Btn href={quoteHref(tour.id)} arrow>
            Price this trip
          </Btn>
          <Btn href={`/customize?from=${tour.city}`} kind="cobalt">
            Change the route
          </Btn>
          <WhatsApp text={wa} />
        </div>
      </PageHead>

      <section className="field field--tight" aria-labelledby="route-h" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <h2 id="route-h" className="count">
            The route, night by night
          </h2>
          <RouteLine stops={route.stops} dayEnds={route.dayEnds} label={`Route of ${name}: ${routeSummary(route.stops, 12)}`} />
        </div>
      </section>

      <section className="field" aria-labelledby="days-h">
        <div className="wrap">
          <div className="shead">
            <Sign id="days-h" size="l" text={`${tour.days} days, one by one.`} />
            <p className="lead">Every day states its driving before you commit to it.</p>
          </div>
          <ol className="days">
            {days.map((d) => {
              const p = dayPhoto(d, used);
              return (
                <li key={d.day} className={`day${p ? "" : " day--nophoto"}`}>
                  <p className="day__num num" aria-hidden="true" data-shade={String(d.day).padStart(2, "0")}>
                    {String(d.day).padStart(2, "0")}
                  </p>
                  <div className="day__body">
                    <h3 className="h3">
                      <span className="sr-only">Day {d.day}: </span>
                      {d.title}
                    </h3>
                    <div className="day__meta">{d.drive && <span>{imperial(d.drive)}</span>}</div>
                    <p className="body">{imperial(d.description)}</p>
                    {(d.highlights ?? []).length > 0 && (
                      <dl className="day__facts">
                        <div>
                          <dt>Highlights</dt>
                          <dd>{(d.highlights ?? []).slice(0, 5).join(" · ")}</dd>
                        </div>
                      </dl>
                    )}
                  </div>
                  {p && <PhotoBox p={p} className="day__photo" sizes="(min-width: 900px) 34vw, 92vw" />}
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="field field--saffron" aria-labelledby="inc-h">
        <div className="wrap split">
          <div className="stack">
            <Sign id="inc-h" size="l" text="What the price covers." />
            <p className="lead">Everything inside Morocco. International flights are yours to book. You pay nothing until this trip is in writing with a price on it.</p>
            <div className="row">
              <Btn href={quoteHref(tour.id)} arrow>
                Price this trip
              </Btn>
              <WhatsApp text={wa} kind="carbon" />
            </div>
          </div>
          <Board
            items={[
              { k: "Included", v: INCLUDED.join(" · ") },
              { k: "Not included", v: EXCLUDED.join(" · ") },
            ]}
          />
        </div>
      </section>

      <section className="field" aria-labelledby="q-h">
        <div className="wrap split">
          <div className="shead">
            <Sign id="q-h" size="l" text="Before you book." />
            <p className="lead">The questions people ask about a trip like this one.</p>
          </div>
          <div>
            <Faq items={faq} />
            <Words from={[tour.summary, ...days.map((d) => d.description)]} />
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="field field--tight" aria-labelledby="rel-h" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <h2 id="rel-h" className="count">
              Also from {city.name}
            </h2>
            <TripList rows={related} />
          </div>
        </section>
      )}
    </>
  );
}
