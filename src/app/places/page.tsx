import type { Metadata } from "next";
import PageHead from "@/components/fs/PageHead";
import Sign from "@/components/fs/Sign";
import { PhotoBox } from "@/components/fs/Media";
import { Card, JsonLd } from "@/components/fs/Blocks";
import { Btn } from "@/components/fs/Btn";
import { placesByReach, REGIONS } from "@/lib/catalogue";
import type { RegionId } from "@/data/places";
import { plainName, imperial } from "@/data/plain";
import { SITE_URL } from "@/data/site";
import { photo, placePhoto } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Where our Morocco tours go",
  description:
    "Every place our private tours reach, in plain English: the Sahara dunes, the canyons, the blue mountain town, the old walled cities, and how many trips go to each.",
  alternates: { canonical: "/places" },
};

export default function PlacesPage() {
  const places = placesByReach();
  const regions = (Object.keys(REGIONS) as RegionId[]).map((id) => ({ id, name: REGIONS[id], places: places.filter((p) => p.region === id) }));
  const hero = photo("/photos/dji-091.jpg")!;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Places our tours reach",
          numberOfItems: places.length,
          itemListElement: places.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${SITE_URL}/places/${p.id}` })),
        }}
      />
      <PageHead
        crumbs={[{ name: "Places", href: "/places" }]}
        label="Where our tours go"
        title={`${places.length} places. Five regions.`}
        lead="Each place with a plain description of what it actually is. Open one to see which trips go there, and on which day."
        media={<PhotoBox p={hero} priority sizes="(min-width: 960px) 56vw, 92vw" caption="A caravan crossing the dunes" />}
      >
        <div className="row">
          <Btn href="/tours" arrow>
            See the trips
          </Btn>
          <Btn href="/customize" kind="cobalt">
            Plan my own
          </Btn>
        </div>
      </PageHead>
      {regions.map((r, ri) => (
        <section key={r.id} className={`field field--tight${ri % 2 ? "" : ""}`} aria-labelledby={`r-${r.id}`} style={ri === 0 ? { paddingTop: 0 } : undefined}>
          <div className="wrap">
            <div className="shead">
              <div className="shead__row">
                <Sign id={`r-${r.id}`} size="l" text={r.name} />
                <p className="label">{r.places.length} places</p>
              </div>
            </div>
            <ul className="cards">
              {r.places.map((p) => (
                <li key={p.id}>
                  <Card
                    href={`/places/${p.id}`}
                    photo={placePhoto(p.id)}
                    plate={{ id: p.id, name: p.name, kicker: r.name, fact: plainName(p.id) }}
                    kicker={plainName(p.id) || (p.dayTrip ? "Day trip" : "")}
                    title={p.name}
                    note={imperial(p.blurb)}
                    meta={p.dayTrip ? "Day trip from Marrakech" : `On ${p.trips} of our trips`}
                  />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}
    </>
  );
}
