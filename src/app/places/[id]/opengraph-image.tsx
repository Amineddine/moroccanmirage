import { ogCard, OG_SIZE, OG_TYPE } from "@/og/card";
import { placePhoto } from "@/lib/photos";
import { routesThrough } from "@/lib/routes";
import { PLACES, PLACES_BY_ID, REGIONS } from "@/data/places";
import { plainName } from "@/data/plain";
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "A place on our Morocco tours, said plainly";

export function generateStaticParams() {
  return PLACES.map((p) => ({ id: p.id }));
}

export default async function Image({ params }: { params: Promise<{ id: string }> | { id: string } }) {
  const { id } = await params;
  const p = PLACES_BY_ID[id];
  const n = routesThrough(id).length;
  return ogCard({
    label: plainName(id) || REGIONS[p.region],
    title: p.name,
    kicker: p.dayTrip ? "A private day trip, back by evening." : `On ${n} of our private trips.`,
    photo: placePhoto(id),
    place: id,
    plate: REGIONS[p.region].replace(/^The /, ""),
  });
}
