import { ogCard, OG_SIZE, OG_TYPE } from "@/og/card";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Moroccan Mirage privacy notice";

export default async function Image() {
  return ogCard({ label: "Moroccan Mirage", title: "Privacy", kicker: "How we handle what you send us." });
}
