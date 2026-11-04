import type { Metadata } from "next";
import Link from "next/link";
import { Plane, Eyebrow, PlaneTitle, Blurb, Ledger } from "@/components/plane/Plane";
import Card from "@/components/plane/Card";
import RouteMap from "@/components/route/RouteMap";
import { placesByReach, REGIONS, coverage } from "@/lib/catalogue";
import { allRoutes } from "@/lib/routes";
import type { RegionId } from "@/data/places";
import { plainName, imperial } from "@/data/plain";

export const metadata: Metadata = {
  title: "Where our Morocco tours go",
  description:
    "Every place our tours reach, explained in plain English — the Sahara dunes, the canyons, the blue mountain town, the old walled cities — with the number of trips that include each one.",
  alternates: { canonical: "/places" },
};

/**
 * A gazetteer: the map of every place first, then the places region by region
 * as cards — ranked within each region by how many itineraries reach them.
 */
export default function PlacesPage() {
  const places = placesByReach();
  const regions = (Object.keys(REGIONS) as RegionId[]).map((id) => ({
    id,
    name: REGIONS[id],
    places: places.filter((p) => p.region === id),
  }));
  const photos = coverage().find((m) => m.label === "Real photographs")!;

  return (
    <main>
      <div className="gaz-head">
        <Plane>
          <Eyebrow>Where you&rsquo;ll go</Eyebrow>
          <PlaneTitle as="h1">Every place we go</PlaneTitle>
          <Blurb>
            Twenty-one places across five parts of the country, each with a plain description of
            what it actually is. Open one to see which trips go there, and on which day.
          </Blurb>
          <Ledger entries={regions.map((r) => ({ label: r.name, value: `${r.places.length} places` }))} />
          <p className="coverage rise">
            <span className="coverage__k">Photography</span>
            {photos.have} of {photos.total} places here have a real photograph. The rest use a
            generated stand-in, marked on the picture itself, until real photography is shot. We
            would rather tell you than pass one off as the other.
          </p>
        </Plane>
        <div className="gaz-head__map">
          <RouteMap
            lines={allRoutes().map((r) => ({ id: r.id, stops: r.stops, tone: "ghost", weight: 1.8 }))}
            nodes={places.map((p) => p.id)}
            draw="reveal"
            label="Map of every place the itineraries reach, with the routes between them"
          />
        </div>
      </div>

      {regions.map((r) => (
        <section key={r.id} className="gaz-region" aria-labelledby={`r-${r.id}`}>
          <header className="gaz-region__head">
            <h2 id={`r-${r.id}`} className="gaz-region__h mirage">
              {r.name}
            </h2>
            <p className="gaz-region__n rise">{r.places.length} places</p>
          </header>
          <ul className="card-grid card-grid--3 listing">
            {r.places.map((p, i) => (
              <li key={p.id}>
                <Card
                  href={`/places/${p.id}`}
                  image={p.image}
                  eyebrow={plainName(p.id) || (p.dayTrip ? "Day trip" : "")}
                  title={p.name}
                  note={imperial(p.blurb)}
                  meta={p.dayTrip ? "Day trip" : `On ${p.trips} of our trips`}
                  flag={p.placeholder}
                  priority={r.id === regions[0].id && i < 3}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}

      <Plane alt>
        <Eyebrow>Next</Eyebrow>
        <PlaneTitle as="h2">Or browse by trip</PlaneTitle>
        <Blurb>
          If you already know how long you have, the itineraries are filterable by length,
          departure city and the regions they cross.
        </Blurb>
        <p className="rise cta-row">
          <Link href="/tours" className="plane__cta">
            Every itinerary
          </Link>
          <Link href="/customize" className="plane__cta">
            Plan your own
          </Link>
        </p>
      </Plane>
    </main>
  );
}
