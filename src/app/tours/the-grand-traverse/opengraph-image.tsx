import { ogCard, OG_SIZE, OG_TYPE } from "@/og/card";
import { photo } from "@/lib/photos";
import { GRAND_TRAVERSE } from "@/data/grand-traverse";
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "The Grand Traverse: twelve days across Morocco, April 2027";

export default async function Image() {
  return ogCard({
    label: "Our flagship · set dates",
    title: GRAND_TRAVERSE.name,
    kicker: `12 days · ${GRAND_TRAVERSE.dates} · US$${GRAND_TRAVERSE.priceFrom.toLocaleString("en-US")} per person`,
    photo: photo("/photos/7r502742.jpg"),
    ground: "carbon",
  });
}
