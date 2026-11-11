import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHead from "@/components/fs/PageHead";
import Sign from "@/components/fs/Sign";
import { PhotoBox } from "@/components/fs/Media";
import { Board, Card, JsonLd, Words } from "@/components/fs/Blocks";
import { Btn, Go, WhatsApp } from "@/components/fs/Btn";
import { EXCURSIONS } from "@/data/excursions";
import { PLACES_BY_ID } from "@/data/places";
import { SITE_URL } from "@/data/site";
import { imperial } from "@/data/plain";
import { photo, placePhotos } from "@/lib/photos";
import { quoteHref } from "@/lib/contact";
import JourneyMap from "@/components/lime/JourneyMap";
import { LegLine } from "@/components/lime/Legs";
import type { LegView } from "@/lib/trip";
import stats from "@/generated/route-stats.json";

const ROAD = stats as unknown as Record<string, { days: Record<string, LegView[]>; from?: string }>;

export function generateStaticParams() {
  return EXCURSIONS.map((e) => ({ id: e.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const ex = EXCURSIONS.find((e) => e.id === id);
  if (!ex) return {};
  const d = `${ex.location}, ${ex.duration.toLowerCase()}, private and chauffeured. ${ex.blurb}`;
  return { title: ex.title, description: d.length > 158 ? d.slice(0, 155) + "…" : d, alternates: { canonical: `/excursions/${ex.id}` } };
}

export default async function ExcursionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ex = EXCURSIONS.find((e) => e.id === id);
  if (!ex) notFound();
  const place = PLACES_BY_ID[ex.id];
  const hero = photo(ex.image) ?? placePhotos(ex.id)[0];
  const others = EXCURSIONS.filter((e) => e.id !== ex.id).slice(0, 3);
  const wa = `Hello, I'd like to book the day trip: ${ex.title}.`;
  const road = ROAD[ex.id]?.days["1"]?.length ? ROAD[ex.id] : null;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TouristTrip",
          name: ex.title,
          description: ex.blurb,
          url: `${SITE_URL}/excursions/${ex.id}`,
          ...(hero ? { image: `${SITE_URL}${encodeURI(hero.src)}` } : {}),
          provider: { "@id": `${SITE_URL}/#agency` },
        }}
      />
      <PageHead
        crumbs={[{ name: "Day trips", href: "/excursions" }, { name: ex.location, href: `/excursions/${ex.id}` }]}
        label={`Private day trip · ${ex.duration}`}
        title={ex.location}
        lead={ex.blurb}
        media={hero && <PhotoBox p={hero} priority sizes="(min-width: 960px) 56vw, 92vw" />}
      >
        <Board
          items={[
            { k: "How long", v: ex.duration },
            { k: "Pick-up", v: "Your hotel or riad" },
            { k: "Vehicle", v: "Private, air-conditioned" },
            { k: "Price", v: ex.price ? `From $${ex.price.toLocaleString("en-US")} per person` : "Priced for your group" },
          ]}
        />
        <div className="row">
          <Btn href={quoteHref(ex.id)} arrow>
            Price this day
          </Btn>
          <WhatsApp text={wa} />
        </div>
      </PageHead>
      <section className="field field--saffron" aria-labelledby="day-h">
        <div className="wrap split">
          <Sign id="day-h" size="l" text="How the day goes." />
          <div className="stack">
            <p className="body">{imperial(ex.program)}</p>
            <ul className="promises">
              {ex.highlights.map((h) => (
                <li key={h}>
                  <span style={{ fontWeight: 700 }}>{h}</span>
                </li>
              ))}
            </ul>
            {place && <Go href={`/places/${place.id}`}>More about {place.name}</Go>}
          </div>
        </div>
      </section>
      {road && (
        <section className="section section--tight" aria-labelledby="road-h">
          <div className="wrap">
            <div className="chapter" id={`ch-${ex.id}`}>
              <div className="chapter__map">
                <JourneyMap id={ex.id} chapter={`ch-${ex.id}`} />
              </div>
              <div className="days chapter__days">
                <div className="day" data-day={1} tabIndex={-1}>
                  <p className="day__n">The road</p>
                  <h2 id="road-h" className="day__t">
                    {road.from} to {ex.location}, and back
                  </h2>
                  <ul className="day__legs">
                    {road.days["1"].map((l, i) => (
                      <li key={i}>
                        <LegLine l={l} />
                      </li>
                    ))}
                  </ul>
                  <p className="day__text">
                    Your driver collects you from your hotel or riad in {road.from} and brings you back the same way in the evening. Times are at the wheel, before stops.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
      <section className="field field--tight" aria-labelledby="more-h">
        <div className="wrap">
          <Words from={[ex.program, ex.blurb, ...ex.highlights]} />
          <div className="shead" style={{ marginTop: "var(--sp-5)" }}>
            <Sign id="more-h" size="m" text="Also a day out." />
          </div>
          <ul className="cards">
            {others.map((e) => (
              <li key={e.id}>
                <Card href={`/excursions/${e.id}`} photo={photo(e.image)} kicker={e.duration} title={e.location} note={e.blurb} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
