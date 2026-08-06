import type { Metadata } from "next";
import { Plane, Eyebrow, PlaneTitle, Blurb } from "@/components/plane/Plane";
import CustomizeClient from "@/components/customize/CustomizeClient";
import { regionsByTrip } from "@/lib/catalogue";
import type { RegionId } from "@/data/places";

export const metadata: Metadata = {
  title: "Plan your own route",
  description:
    "Six questions — how long, where you land, which regions, what pace, which season, how many of you — and we come back with a written itinerary and a price.",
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
          <Eyebrow>Nothing quite right?</Eyebrow>
          <PlaneTitle as="h1">Plan your own route</PlaneTitle>
          <Blurb>
            Six questions, and the catalogue narrows as you answer them. What you send us is a plan
            with a shortlist attached, not a blank message — so the reply is a real proposal.
          </Blurb>
        </Plane>
      </div>
      <div className="pair pair--alt">
        <div className="plane">
          <CustomizeClient regionsByTrip={map} />
        </div>
      </div>
    </main>
  );
}
