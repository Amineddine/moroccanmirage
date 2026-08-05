import type { Metadata } from "next";
import Tile from "@/components/wall/Tile";
import { Wall, CoverageMeter } from "@/components/wall/Wall";
import { placesByReach, coverage, REGIONS } from "@/lib/catalogue";
import type { RegionId } from "@/data/places";

export const metadata: Metadata = {
  title: "Every place",
  description:
    "Every place our itineraries reach, from Erg Chebbi to the Rif — grouped by region, with the number of trips that include each one.",
  alternates: { canonical: "/places" },
};

export default function PlacesPage() {
  const places = placesByReach();
  const regions = Object.entries(REGIONS) as [RegionId, string][];

  return (
    <main className="mx-auto max-w-[1220px] px-6 pt-28 pb-24 lg:px-12 md:pt-36 md:pb-32">
      <p className="tile__eyebrow !text-[10.5px] !tracking-[0.30em]">
        <span aria-hidden className="tile__star">
          ✦
        </span>
        The catalogue
      </p>
      <h1 className="font-display mt-5 max-w-[16ch] text-[clamp(2.2rem,5.4vw,3.8rem)] leading-[1.03] font-light text-bone">
        Every place we go
      </h1>
      <p className="mt-7 max-w-[58ch] text-[16px] leading-[1.75] text-muted">
        Grouped by region, ranked within each by how many of our itineraries reach them. Open any
        one to see which trips include it and on which day.
      </p>

      <div className="mt-12">
        <CoverageMeter metrics={coverage()} />
      </div>

      {regions.map(([id, name]) => {
        const inRegion = places.filter((p) => p.region === id);
        if (inRegion.length === 0) return null;
        return (
          <section key={id} className="mt-16 first:mt-10">
            <div className="mb-4 flex items-baseline justify-between gap-6 border-b border-bone/15 pb-3">
              <h2 className="font-display text-[clamp(1.3rem,2.6vw,1.9rem)] font-light text-bone">
                {name}
              </h2>
              <span className="mono-note">{inRegion.length} places</span>
            </div>
            <Wall>
              {inRegion.map((p, i) => (
                <Tile
                  key={p.id}
                  alt={i % 4 === 1 || i % 4 === 2}
                  eyebrow={p.dayTrip ? "Day trip" : name}
                  title={p.name}
                  href={`/places/${p.id}`}
                  image={p.image}
                  placeholder={p.placeholder}
                  blurb={p.blurb}
                  footLeft={
                    p.dayTrip ? "Single-day escape" : `In ${p.trips} itineraries`
                  }
                />
              ))}
            </Wall>
          </section>
        );
      })}
    </main>
  );
}
