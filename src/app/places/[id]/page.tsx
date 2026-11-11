import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import PageHead from "@/components/fs/PageHead";
import Sign from "@/components/fs/Sign";
import { PhotoBox, Plate } from "@/components/fs/Media";
import { Board, Card, JsonLd, TripList, Words } from "@/components/fs/Blocks";
import { Btn, WhatsApp } from "@/components/fs/Btn";
import { PLACES, PLACES_BY_ID, REGIONS } from "@/data/places";
import { EXCURSIONS } from "@/data/excursions";
import { placesByReach, grandTraverseIncludes } from "@/lib/catalogue";
import { routesThrough } from "@/lib/routes";
import { tripRows } from "@/lib/rows";
import { SITE_URL } from "@/data/site";
import { plainName, imperial } from "@/data/plain";
import { placePhoto, placePhotos } from "@/lib/photos";
import { quoteHref } from "@/lib/contact";
import OverviewMap from "@/components/lime/OverviewMap";
import outline from "@/generated/outline.json";

const PLACE_XY = outline.places as unknown as Record<string, [number, number]>;

export function generateStaticParams() {
  return PLACES.map((p) => ({ id: p.id }));
}

const clip = (s: string, n = 155) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n - 1)).replace(/[,;—–-]\s*$/, "") + "…");

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const place = PLACES_BY_ID[id];
  if (!place) return {};
  return {
    title: `${place.name}: ${plainName(id) || "Morocco"}`,
    description: clip(imperial(place.blurb)),
    alternates: { canonical: `/places/${place.id}` },
  };
}

export default async function PlacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const place = PLACES_BY_ID[id];
  if (!place) notFound();

  const reach = placesByReach().find((p) => p.id === id)!;
  const routes = routesThrough(id);
  const onSig = grandTraverseIncludes(id);
  const excursion = EXCURSIONS.find((e) => e.id === id);
  const pics = placePhotos(id);
  const hero = pics[0] ?? null;
  const gallery = pics.slice(1, 4);
  const neighbours = placesByReach().filter((p) => p.region === place.region && p.id !== id).slice(0, 3);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TouristAttraction",
          name: place.name,
          description: place.blurb,
          url: `${SITE_URL}/places/${place.id}`,
          ...(hero ? { image: `${SITE_URL}${encodeURI(hero.src)}` } : {}),
          address: { "@type": "PostalAddress", addressCountry: "MA" },
        }}
      />
      <PageHead
        crumbs={[{ name: "Places", href: "/places" }, { name: place.name, href: `/places/${place.id}` }]}
        label={plainName(id) || REGIONS[place.region]}
        title={place.name}
        lead={imperial(place.blurb)}
        media={
          hero ? (
            <PhotoBox p={hero} priority sizes="(min-width: 960px) 56vw, 92vw" />
          ) : (
            <Plate id={id} name={place.name} kicker={REGIONS[place.region]} fact={plainName(id)} />
          )
        }
      >
        <Board
          items={[
            { k: place.dayTrip ? "Trip type" : "Goes there", v: place.dayTrip ? "Day trip, back by evening" : `${reach.trips} of our trips` },
            { k: "Part of the country", v: REGIONS[place.region] },
            ...(onSig ? [{ k: "On our flagship", v: "The Grand Traverse" }] : []),
          ]}
        />
        <div className="row">
          {excursion ? (
            <Btn href={`/excursions/${excursion.id}`} arrow>
              See the day trip
            </Btn>
          ) : (
            <Btn href={quoteHref()} arrow>
              Get my price
            </Btn>
          )}
          <WhatsApp text={`Hello, I'd like to visit ${place.name} on a private tour.`} />
        </div>
      </PageHead>

      {gallery.length > 0 && (
        <section className="field field--tight" aria-label={`More of ${place.name}`} style={{ paddingTop: 0 }}>
          <div className="wrap">
            <ul className="cards">
              {gallery.map((g) => (
                <li key={g.src}>
                  <figure className="photo photo--wide rise">
                    <div className="photo__frame">
                      <Image src={g.src} alt={g.alt} width={g.width} height={g.height} sizes="(min-width: 1100px) 30vw, (min-width: 700px) 46vw, 92vw" />
                    </div>
                    <figcaption>{g.caption}</figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {routes.length > 0 && (
        <section className="field field--saffron" aria-labelledby="trips-h">
          <div className="wrap">
            <div className="shead">
              <Sign id="trips-h" size="l" text={`${routes.length} of our trips go here.`} />
            </div>
            {/* Where it is, and every journey that passes through it, drawn on the engraved map. */}
            <div style={{ margin: "0 0 var(--sp-5)" }}>
              <OverviewMap visible={routes.map((r) => r.id)} pin={PLACE_XY[id]} />
            </div>
            <TripList rows={tripRows(routes)} />
          </div>
        </section>
      )}

      <section className="field field--tight" aria-labelledby="near-h">
        <div className="wrap">
          <Words from={[place.blurb]} />
          {neighbours.length > 0 && (
            <>
              <div className="shead" style={{ marginTop: "var(--sp-5)" }}>
                <Sign id="near-h" size="m" text={`Also in ${REGIONS[place.region]}`} />
              </div>
              <ul className="cards">
                {neighbours.map((p) => (
                  <li key={p.id}>
                    <Card
                      href={`/places/${p.id}`}
                      photo={placePhoto(p.id)}
                      plate={{ id: p.id, name: p.name, kicker: REGIONS[p.region], fact: plainName(p.id) }}
                      kicker={plainName(p.id)}
                      title={p.name}
                      meta={p.dayTrip ? "Day trip" : `On ${p.trips} of our trips`}
                    />
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>
    </>
  );
}
