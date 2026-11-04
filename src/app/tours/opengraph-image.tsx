import { ogCard, OG_SIZE, OG_TYPE } from "@/og/card";
import { photo } from "@/lib/photos";
import { allRoutes } from "@/lib/routes";
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Every private Moroccan Mirage tour, from 3 to 15 days";

export default async function Image() {
  return ogCard({
    label: "All our private tours",
    title: `${allRoutes().length} ways across Morocco.`,
    kicker: "3 to 15 days, each driven start to finish by the same person.",
    photo: photo("/AIT BEN HADDOU.jpg"),
    ground: "saffron",
  });
}
