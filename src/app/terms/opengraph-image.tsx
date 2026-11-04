import { ogCard, OG_SIZE, OG_TYPE } from "@/og/card";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Moroccan Mirage booking terms";

export default async function Image() {
  return ogCard({ label: "Moroccan Mirage", title: "Booking terms", kicker: "How booking and payment work." });
}
