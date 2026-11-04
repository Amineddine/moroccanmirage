import { ogCard, OG_SIZE, OG_TYPE } from "@/og/card";
import { photo } from "@/lib/photos";
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Moroccan Mirage: private Morocco tours with one driver";

export default async function Image() {
  return ogCard({
    label: "Private Morocco tours",
    title: "Morocco",
    kicker: "One driver from the first morning to the last. A written plan and price in 24 hours.",
    photo: photo("/photos/b-31.jpg"),
    ground: "carbon",
  });
}
