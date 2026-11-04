import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Plane, Eyebrow, PlaneTitle, Blurb, Ledger } from "@/components/plane/Plane";
import RouteMap, { smoothPath } from "@/components/route/RouteMap";
import TourIndex, { type TourRow } from "@/components/tours/TourIndex";
import { CITY_META, CITY_IDS, TOURS_BY_CITY, type CityId } from "@/data/tours";
import { REGIONS } from "@/data/places";
import { MAP_H, MAP_W } from "@/data/geo";
import { dims } from "@/data/image-sizes";
import { allRoutes, routeSummary } from "@/lib/routes";
import { SITE_URL } from "@/data/site";
import { AIRPORTS } from "@/data/plain";

export function generateStaticParams() {
  return CITY_IDS.map((city) => ({ city }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city } = await params;
  const meta = CITY_META[city as CityId];
  if (!meta) return {};
  return {
    title: `Morocco tours starting in ${meta.name}`,
    description: `Private, chauffeured tours that begin where your flight lands, at ${meta.name} (${AIRPORTS[city as CityId].code}). ${meta.intro}`,
    alternates: { canonical: `/tours/${city}` },
  };
}

export default async function CityPage({ params }: { params: Promise<{ city: string }> }) {
  const { city } = await params;
  const meta = CITY_META[city as CityId];
  if (!meta) notFound();

  const tours = TOURS_BY_CITY(city as CityId);
  const routes = allRoutes().filter((r) => r.city === city);

  const rows: TourRow[] = routes.map((r) => ({
    id: r.id,
    href: r.href,
    title: r.title,
    days: r.days,
    nights: r.nights,
    from: r.cityName,
    route: routeSummary(r.stops),
    crosses: r.regions.map((x) => REGIONS[x].replace(/^The /, "")).join(" · "),
    price: "Priced for your group",
    d: smoothPath(r.stops),
    image: { src: r.image, alt: "", ...dims(r.image) },
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Tours from ${meta.name}`,
    numberOfItems: tours.length,
    itemListElement: tours.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.title,
      url: `${SITE_URL}/tours/${t.city}/${t.id}`,
    })),
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Plane className="tidx-head">
        <Eyebrow>
          <Link href="/tours" className="plane__link">
            All tours
          </Link>
          <span className="eyebrow__sep">/ {meta.epithet}</span>
        </Eyebrow>
        <PlaneTitle as="h1">Tours from {meta.name}</PlaneTitle>
        <p className="place-head__plain rise">
          Land at {AIRPORTS[city as CityId].name} ({AIRPORTS[city as CityId].code}) and we meet you
          inside the terminal.
        </p>
        <Blurb>{meta.intro}</Blurb>
        <Ledger
          entries={[
            { label: "Trips from here", value: `${tours.length}` },
            {
              label: "Lengths",
              value: `${Math.min(...tours.map((t) => t.days))}–${Math.max(...tours.map((t) => t.days))} days`,
            },
            { label: "Price", value: "Priced for your group" },
          ]}
        />
      </Plane>

      <TourIndex
        rows={rows}
        count={`${rows.length} trips starting in ${meta.name}`}
        mapW={MAP_W}
        mapH={MAP_H}
        map={
          <RouteMap
            lines={routes.map((r) => ({ id: r.id, stops: r.stops, tone: "ghost", weight: 2.2 }))}
            draw="static"
            focus={city}
            label={`Map of the routes that start in ${meta.name}`}
            className="tidx__map"
          />
        }
      />

      <Plane alt>
        <Eyebrow>Flying into somewhere else?</Eyebrow>
        <PlaneTitle as="h2">The other three airports</PlaneTitle>
        <ul className="listing rows">
          {CITY_IDS.filter((c) => c !== city).map((c) => (
            <li key={c}>
              <Link href={`/tours/${c}`} className="trip-row rise">
                <span className="trip-row__d">{TOURS_BY_CITY(c).length} trips</span>
                <span className="trip-row__t">Land in {CITY_META[c].name}</span>
                <span className="trip-row__m">{CITY_META[c].epithet}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Plane>
    </main>
  );
}
