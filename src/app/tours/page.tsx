import type { Metadata } from "next";
import Link from "next/link";
import { Plane, Eyebrow, PlaneTitle, Blurb } from "@/components/plane/Plane";
import RouteMap, { smoothPath } from "@/components/route/RouteMap";
import TourIndex, { type TourRow } from "@/components/tours/TourIndex";
import { TOURS, CITY_META, CITY_IDS } from "@/data/tours";
import { GRAND_TRAVERSE } from "@/data/grand-traverse";
import { REGIONS, type RegionId } from "@/data/places";
import { MAP_H, MAP_W } from "@/data/geo";
import { dims } from "@/data/image-sizes";
import { allRoutes, routeSummary } from "@/lib/routes";
import { SITE_URL } from "@/data/site";

export const metadata: Metadata = {
  title: "All 23 private Morocco tours",
  description:
    "Every private, chauffeured Morocco tour we run, from 3 to 15 days — filter by trip length, the airport you fly into, or the part of the country you want to see.",
  alternates: { canonical: "/tours" },
};

const LENGTHS = [
  { id: "3-5", label: "3–5 days", min: 3, max: 5 },
  { id: "6-8", label: "6–8 days", min: 6, max: 8 },
  { id: "9-12", label: "9–12 days", min: 9, max: 12 },
  { id: "13-15", label: "13–15 days", min: 13, max: 15 },
];

const crosses = (rs: RegionId[]) => rs.map((r) => REGIONS[r].replace(/^The /, "")).join(" · ");

/**
 * Filtering lives here. URL state, so a filtered view is linkable and works
 * without JavaScript; the Grand Traverse is filtered like any other route.
 */
export default async function ToursPage({
  searchParams,
}: {
  searchParams: Promise<{ len?: string; from?: string; region?: string }>;
}) {
  const sp = await searchParams;
  const routes = allRoutes();
  const len = LENGTHS.find((x) => x.id === sp.len);
  const from = CITY_IDS.find((c) => c === sp.from);
  const region = (Object.keys(REGIONS) as RegionId[]).find((r) => r === sp.region);

  const visible = routes.filter((r) => {
    if (from && r.city !== from) return false;
    if (len && (r.days < len.min || r.days > len.max)) return false;
    if (region && !r.regions.includes(region)) return false;
    return true;
  });

  const rows: TourRow[] = visible.map((r) => {
    const grand = r.id === "grand-traverse";
    const src = grand ? GRAND_TRAVERSE.hero : r.image;
    return {
      id: r.id,
      href: r.href,
      title: r.title,
      days: r.days,
      nights: r.nights,
      from: r.cityName,
      route: routeSummary(r.stops),
      crosses: crosses(r.regions),
      price: grand
        ? `US$${GRAND_TRAVERSE.priceFrom.toLocaleString("en-US")} per person`
        : "Priced for your group",
      signature: grand,
      d: smoothPath(r.stops),
      image: { src, alt: "", ...dims(src) },
    };
  });

  const qs = (patch: Record<string, string | undefined>) => {
    const next = { len: len?.id, from, region, ...patch };
    const e = Object.entries(next).filter(([, v]) => v) as [string, string][];
    return e.length ? `/tours?${new URLSearchParams(e)}` : "/tours";
  };
  const active = Boolean(len || from || region);
  const chip = (on: boolean) => `filter-chip${on ? " filter-chip--on" : ""}`;
  const count =
    visible.length === 0
      ? "No trip matches those filters"
      : `${visible.length} ${visible.length === 1 ? "trip" : "trips"}${active ? ` of ${routes.length}` : ""}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Moroccan Mirage itineraries",
    numberOfItems: TOURS.length + 1,
    itemListElement: TOURS.map((t, i) => ({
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
        <Eyebrow>All our trips</Eyebrow>
        <PlaneTitle as="h1">Every Morocco tour we run</PlaneTitle>
        <Blurb>
          {routes.length} private routes, 3 to 15 days, driven end to end by the same person. Every
          line on the map is one of them. Filter by how long you have, the airport you fly into, or
          what you most want to see — then open one to read it day by day.
        </Blurb>

        <nav className="filters rise" aria-label="Filter the trips">
          <div className="filters__group" role="group" aria-label="Trip length">
            <span className="filters__k">Trip length</span>
            {LENGTHS.map((l) => (
              <Link
                key={l.id}
                href={qs({ len: len?.id === l.id ? undefined : l.id })}
                className={chip(len?.id === l.id)}
                aria-current={len?.id === l.id ? "true" : undefined}
                scroll={false}
              >
                {l.label}
              </Link>
            ))}
          </div>
          <div className="filters__group" role="group" aria-label="Airport you fly into">
            <span className="filters__k">Fly into</span>
            {CITY_IDS.map((c) => (
              <Link
                key={c}
                href={qs({ from: from === c ? undefined : c })}
                className={chip(from === c)}
                aria-current={from === c ? "true" : undefined}
                scroll={false}
              >
                {CITY_META[c].name}
              </Link>
            ))}
          </div>
          <div className="filters__group" role="group" aria-label="Part of the country">
            <span className="filters__k">You want to see</span>
            {(Object.keys(REGIONS) as RegionId[]).map((r) => (
              <Link
                key={r}
                href={qs({ region: region === r ? undefined : r })}
                className={chip(region === r)}
                aria-current={region === r ? "true" : undefined}
                scroll={false}
              >
                {REGIONS[r].replace(/^The /, "")}
              </Link>
            ))}
          </div>
          {active && (
            <Link href="/tours" className="filters__clear" scroll={false}>
              Clear filters
            </Link>
          )}
        </nav>
      </Plane>

      <TourIndex
        rows={rows}
        count={count}
        mapW={MAP_W}
        mapH={MAP_H}
        map={
          <RouteMap
            lines={routes.map((r) => ({ id: r.id, stops: r.stops, tone: "ghost", weight: 2.2 }))}
            draw="static"
            labels="nodes"
            label="Map of Morocco with the route of every tour drawn on it"
            className="tidx__map"
          />
        }
      />

      {visible.length === 0 && (
        <Plane alt>
          <Eyebrow>Nothing matches</Eyebrow>
          <PlaneTitle as="h2">We have not built that one yet</PlaneTitle>
          <Blurb>
            Nothing on the list matches that combination — which is easily fixed. Every route is
            private and built to order, so tell us what you want and we will price it.
          </Blurb>
          <p className="rise cta-row">
            <Link href="/customize" className="plane__cta">
              Plan my trip
            </Link>
            <Link href="/tours" className="plane__cta" scroll={false}>
              Clear filters
            </Link>
          </p>
        </Plane>
      )}
    </main>
  );
}
