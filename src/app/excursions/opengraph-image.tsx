import { ogCard, OG_SIZE, OG_TYPE } from "@/og/card";
import { photo } from "@/lib/photos";
import { EXCURSIONS } from "@/data/excursions";
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Private day trips from Marrakech and beyond";

export default async function Image() {
  return ogCard({
    label: "Private day trips",
    title: "Out and back in a day.",
    kicker: `${EXCURSIONS.length} day trips, priced for your group.`,
    photo: photo("/IMLIL.jpg"),
  });
}
