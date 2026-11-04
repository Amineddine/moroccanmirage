import { ogCard, OG_SIZE, OG_TYPE } from "@/og/card";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Get a written plan and price for your Morocco trip in 24 hours";

export default async function Image() {
  return ogCard({
    label: "Get my price",
    title: "Your plan and price in 24 hours.",
    kicker: "A written day-by-day plan with a price on it. Nothing to pay on this website.",
  });
}
