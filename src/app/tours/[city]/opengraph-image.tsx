import { ogCard, OG_SIZE, OG_TYPE } from "@/og/card";
import { placePhoto } from "@/lib/photos";
import { allRoutes } from "@/lib/routes";
import { CITY_IDS, CITY_META, type CityId } from "@/data/tours";
import { AIRPORTS } from "@/data/plain";
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Private Morocco tours from the airport you land at";

export function generateStaticParams() {
  return CITY_IDS.map((city) => ({ city }));
}

export default async function Image({ params }: { params: Promise<{ city: string }> | { city: string } }) {
  const { city } = await params;
  const meta = CITY_META[city as CityId];
  const n = allRoutes().filter((r) => r.city === city).length;
  return ogCard({
    label: `Fly into ${meta.name} · ${AIRPORTS[city].code}`,
    title: `Land in ${meta.name}.`,
    kicker: `${n} private trips start here, with your driver waiting in arrivals.`,
    photo: placePhoto(city),
    place: city,
    plate: AIRPORTS[city].code,
  });
}
