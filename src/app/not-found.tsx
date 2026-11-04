import Link from "next/link";
import { Plane, Eyebrow, PlaneTitle, Blurb } from "@/components/plane/Plane";
import RouteMap from "@/components/route/RouteMap";
import { allRoutes } from "@/lib/routes";

/**
 * A 404 is still a page of the site: the map of every road we do run, and three
 * real ways onward.
 *
 * No `metadata` export here: Next treats one on not-found.tsx as a Pages-router
 * signal and the build dies looking for /_document. The tab title stays the
 * site default as a result.
 */
export default function NotFound() {
  return (
    <main className="lost">
      <Plane>
        <Eyebrow>404 — off the map</Eyebrow>
        <PlaneTitle as="h1">That road doesn&rsquo;t go anywhere</PlaneTitle>
        <Blurb>
          The page you asked for isn&rsquo;t here. These roads are — every line on the map is one of
          our trips.
        </Blurb>
        <p className="rise cta-row">
          <Link href="/" className="plane__cta">
            Homepage
          </Link>
          <Link href="/tours" className="plane__cta">
            All 23 trips
          </Link>
          <Link href="/contact" className="plane__cta">
            Talk to us
          </Link>
        </p>
      </Plane>
      <div className="lost__map">
        <RouteMap
          lines={allRoutes().map((r) => ({ id: r.id, stops: r.stops, tone: "ghost", weight: 2 }))}
          draw="reveal"
          label="Map of every itinerary's route"
          degrees
        />
      </div>
    </main>
  );
}
