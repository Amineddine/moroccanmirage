import { ogCard, OG_SIZE, OG_TYPE } from "@/og/card";
import { photo } from "@/lib/photos";
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "About Moroccan Mirage, private tours from Marrakech since 2018";

export default async function Image() {
  return ogCard({
    label: "Marrakech · since 2018",
    title: "Who you travel with.",
    kicker: "Private trips the length of Morocco, with the same driver throughout.",
    photo: photo("/marrakech tour 2.jpg"),
  });
}
