import { ogCard, OG_SIZE, OG_TYPE } from "@/og/card";
import { photo, placePhotos } from "@/lib/photos";
import { EXCURSIONS } from "@/data/excursions";
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "A private day trip with Moroccan Mirage";

export function generateStaticParams() {
  return EXCURSIONS.map((e) => ({ id: e.id }));
}

export default async function Image({ params }: { params: Promise<{ id: string }> | { id: string } }) {
  const { id } = await params;
  const e = EXCURSIONS.find((x) => x.id === id)!;
  return ogCard({
    label: `Private day trip · ${e.duration}`,
    title: e.location,
    kicker: e.blurb.length > 120 ? e.blurb.slice(0, e.blurb.lastIndexOf(" ", 117)) + "…" : e.blurb,
    photo: photo(e.image) ?? placePhotos(e.id)[0] ?? null,
    place: e.id,
    plate: "Day trip",
  });
}
