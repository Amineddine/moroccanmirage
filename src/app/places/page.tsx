import type { Metadata } from "next";
import Link from "next/link";
import { Pair, Plane, Eyebrow, PlaneTitle, Blurb, Ledger } from "@/components/plane/Plane";
import { CoverageMeter } from "@/components/plane/CoverageMeter";
import { placesByReach, coverage, REGIONS } from "@/lib/catalogue";
import type { RegionId } from "@/data/places";

export const metadata: Metadata = {
  title: "Every place",
  description:
    "Every place our itineraries reach, from Erg Chebbi to the Rif — with the number of trips that include each one.",
  alternates: { canonical: "/places" },
};

export default function PlacesPage() {
  const places = placesByReach();
  const metrics = coverage().filter((m) => m.label !== "Real photographs");
  const byRegion = (Object.keys(REGIONS) as RegionId[]).map((id) => ({
    id,
    name: REGIONS[id],
    n: places.filter((p) => p.region === id).length,
  }));

  return (
    <main>
      <Plane>
        <Eyebrow>The catalogue</Eyebrow>
        <PlaneTitle as="h1">Every place we go</PlaneTitle>
        <Blurb>
          Twenty-one places across five regions, ranked by how many of our itineraries reach them.
          Open any one to see which trips include it and on which day.
        </Blurb>
        <Ledger entries={byRegion.map((r) => ({ label: r.name, value: `${r.n} places` }))} />
        <div className="rise" style={{ maxWidth: "760px" }}>
          <CoverageMeter metrics={metrics} />
        </div>
      </Plane>

      {places.map((p, i) => (
        <Pair
          key={p.id}
          alt={i % 2 === 1}
          priority={i === 0}
          eyebrow={p.dayTrip ? "Day trip" : REGIONS[p.region]}
          title={p.name}
          href={`/places/${p.id}`}
          blurb={p.blurb}
          ledger={
            p.dayTrip
              ? [
                  { label: "Format", value: "Single-day escape" },
                  { label: "Region", value: REGIONS[p.region] },
                ]
              : [
                  { label: "Reached by", value: `${p.trips} itineraries` },
                  { label: "Region", value: REGIONS[p.region] },
                ]
          }
          image={p.image}
          caption={`${p.name}, Morocco`}
          placeholder={p.placeholder}
          action={p.dayTrip ? "See the day trip" : `See the ${p.trips} itineraries`}
        />
      ))}

      <Plane alt>
        <Eyebrow>Next</Eyebrow>
        <PlaneTitle as="h2">Or browse by trip</PlaneTitle>
        <Blurb>
          If you already know how long you have, the itineraries are filterable by length,
          departure city and the regions they cross.
        </Blurb>
        <p className="rise" style={{ display: "flex", flexWrap: "wrap", gap: "14px" }}>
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
