import type { Metadata } from "next";
import Image from "next/image";
import { Plane, Eyebrow, PlaneTitle, Blurb } from "@/components/plane/Plane";
import CustomizeClient from "@/components/customize/CustomizeClient";
import RouteMap from "@/components/route/RouteMap";
import { allRoutes } from "@/lib/routes";
import { PLACES } from "@/data/places";
import { regionsByTrip } from "@/lib/catalogue";
import type { RegionId } from "@/data/places";

export const metadata: Metadata = {
  title: "Plan my Morocco trip",
  description:
    "Six questions — how long you have, which airport you fly into, what you want to see, the pace, the season and how many of you — and we come back within 24 hours with a written day-by-day plan and a price.",
  alternates: { canonical: "/customize" },
};

export default function CustomizePage() {
  // Serialised for the client: which regions each itinerary crosses, derived at build time.
  const map: Record<string, RegionId[]> = {};
  for (const [id, set] of regionsByTrip()) map[id] = [...set];

  return (
    <main>
      <div className="pair">
        <Plane>
          <Eyebrow>Nothing on the list quite right?</Eyebrow>
          <PlaneTitle as="h1">Plan my own trip</PlaneTitle>
          <Blurb>
            Six questions, and our real trips narrow as you answer. What reaches us is a plan with a
            shortlist attached rather than a blank message — so what comes back is a real proposal,
            within 24 hours, with a price. Nothing is paid here.
          </Blurb>

          {/* The photograph is the argument: one sealed road, one piste leaving
              it, and the country carrying on past both. It sits as a plate on
              paper rather than full-bleed — every other route on the site opens
              by shouting, and the page where you sit down and decide should not. */}
          <figure className="route-plate">
            <Image
              src="/plan-your-own-route.jpg"
              alt="An unpaved piste leaving the sealed road in southern Morocco and running toward distant dunes at low sun"
              width={1376}
              height={768}
              priority
              sizes="(max-width: 900px) 100vw, 1100px"
              className="route-plate__img"
            />
            <figcaption className="route-plate__cap">
              <span><b>The fork below Erg Chebbi</b> — where the sealed road stops deciding for you</span>
              <span>Sheet № 007 · Plan your own</span>
            </figcaption>
          </figure>
        </Plane>
      </div>
      <div className="pair pair--alt">
        <div className="plane">
          <CustomizeClient
            regionsByTrip={map}
            map={
              <RouteMap
                lines={allRoutes()
                  .filter((r) => r.id !== "grand-traverse")
                  .map((r) => ({ id: r.id, stops: r.stops, tone: "ghost", weight: 2.2 }))}
                nodes={PLACES.map((p) => p.id)}
                labels="none"
                draw="static"
                label="Map of the catalogue's routes; the regions you choose light up"
                className="rmap--plan"
              />
            }
          />
        </div>
      </div>
    </main>
  );
}
