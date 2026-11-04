import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHead from "@/components/fs/PageHead";
import Sign from "@/components/fs/Sign";
import { PhotoBox } from "@/components/fs/Media";
import { Board, JsonLd, TripList } from "@/components/fs/Blocks";
import { Btn, WhatsApp } from "@/components/fs/Btn";
import { CITY_IDS, CITY_META, TOURS_BY_CITY, type CityId } from "@/data/tours";
import { AIRPORTS } from "@/data/plain";
import { SITE_URL } from "@/data/site";
import { allRoutes } from "@/lib/routes";
import { tripRows } from "@/lib/rows";
import { placePhoto } from "@/lib/photos";

export function generateStaticParams() {
  return CITY_IDS.map((city) => ({ city }));
}

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }): Promise<Metadata> {
  const { city } = await params;
  const meta = CITY_META[city as CityId];
  if (!meta) return {};
  const n = TOURS_BY_CITY(city as CityId).length;
  return {
    title: `Private Morocco tours from ${meta.name}`,
    description: `${n} private, chauffeured tours that start where your flight lands, at ${meta.name} (${AIRPORTS[city].code}). Your driver meets you inside arrivals.`,
    alternates: { canonical: `/tours/${city}` },
  };
}

export default async function CityPage({ params }: { params: Promise<{ city: string }> }) {
  const { city } = await params;
  const meta = CITY_META[city as CityId];
  if (!meta) notFound();
  const routes = allRoutes().filter((r) => r.city === city);
  const days = routes.map((r) => r.days);
  const pic = placePhoto(city);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: `Tours from ${meta.name}`,
          numberOfItems: routes.length,
          itemListElement: routes.map((r, i) => ({ "@type": "ListItem", position: i + 1, name: r.title, url: `${SITE_URL}${r.href}` })),
        }}
      />
      <PageHead
        crumbs={[{ name: "Tours", href: "/tours" }, { name: meta.name, href: `/tours/${city}` }]}
        label={`Private tours from ${meta.name}`}
        title={`Land in ${meta.name}.`}
        lead={`Land at ${AIRPORTS[city].name} (${AIRPORTS[city].code}) and your driver is waiting inside arrivals. ${meta.intro}`}
        media={pic && <PhotoBox p={pic} priority sizes="(min-width: 960px) 56vw, 92vw" />}
      >
        <Board
          items={[
            { k: "Airport", v: `${AIRPORTS[city].name} · ${AIRPORTS[city].code}` },
            { k: "Trips from here", v: `${routes.length}, from ${Math.min(...days)} to ${Math.max(...days)} days` },
            { k: "Price", v: "Priced for your group, in writing within 24 hours" },
          ]}
        />
        <div className="row">
          <Btn href={`/customize?from=${city}`} kind="cobalt">
            Plan my own from {meta.name}
          </Btn>
          <WhatsApp text={`Hello, I'm flying into ${meta.name} and looking at a private tour.`} />
        </div>
      </PageHead>

      <section className="field field--tight" aria-labelledby="list-h" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <h2 id="list-h" className="count">
            {routes.length} trips starting in {meta.name}
          </h2>
          <TripList rows={tripRows(routes)} />
        </div>
      </section>

      <section className="field field--saffron" aria-labelledby="other-h">
        <div className="wrap">
          <div className="shead">
            <Sign id="other-h" size="l" text="Flying in somewhere else?" />
          </div>
          <ul className="trips">
            {CITY_IDS.filter((c) => c !== city).map((c) => (
              <li key={c}>
                <Link href={`/tours/${c}`} className="trip">
                  <span className="trip__d num" aria-hidden="true">
                    {TOURS_BY_CITY(c).length}
                    <small>trips</small>
                  </span>
                  <span className="trip__t">Land in {CITY_META[c].name}</span>
                  <span className="trip__r">
                    {AIRPORTS[c].name} · {AIRPORTS[c].code}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
