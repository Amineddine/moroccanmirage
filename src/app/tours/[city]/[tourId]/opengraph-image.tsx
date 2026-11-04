import { ogCard, OG_SIZE, OG_TYPE } from "@/og/card";
import { leadPhoto } from "@/lib/photos";
import { routeById, routeSummary } from "@/lib/routes";
import { TOURS } from "@/data/tours";
import { tripName } from "@/data/names";
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "A private Moroccan Mirage tour, day by day";

export function generateStaticParams() {
  return TOURS.map((t) => ({ city: t.city, tourId: t.id }));
}

export default async function Image({ params }: { params: Promise<{ city: string; tourId: string }> | { city: string; tourId: string } }) {
  const { tourId } = await params;
  const r = routeById(tourId)!;
  return ogCard({
    label: `${r.days}-day private tour from ${r.cityName}`,
    title: tripName(r.id, r.title),
    kicker: routeSummary(r.stops),
    photo: leadPhoto(r.stops, r.id),
  });
}
