import { ogCard, OG_SIZE, OG_TYPE } from "@/og/card";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Plan your own private Morocco trip in six questions";

export default async function Image() {
  return ogCard({
    label: "Plan my own trip",
    title: "Draw your own route.",
    kicker: "Six questions, then a written plan and price within 24 hours.",
    ground: "saffron",
  });
}
