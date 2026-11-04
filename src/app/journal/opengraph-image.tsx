import { ogCard, OG_SIZE, OG_TYPE } from "@/og/card";
import { photo } from "@/lib/photos";
import { JOURNAL } from "@/data/journal";
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Moroccan Mirage travel notes";

export default async function Image() {
  return ogCard({
    label: "The journal",
    title: "Notes from the road.",
    kicker: "Written from the routes we drive.",
    photo: photo(JOURNAL[0].cover),
  });
}
