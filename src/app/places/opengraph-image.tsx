import { ogCard, OG_SIZE, OG_TYPE } from "@/og/card";
import { photo } from "@/lib/photos";
import { PLACES } from "@/data/places";
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "The 21 places our Morocco tours go, in five regions";

export default async function Image() {
  return ogCard({
    label: "Where our tours go",
    title: `${PLACES.length} places. Five regions.`,
    kicker: "Each one said plainly, with the trips that go there.",
    photo: photo("/photos/dji-091.jpg"),
  });
}
