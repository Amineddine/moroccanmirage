import { ogCard, OG_SIZE, OG_TYPE } from "@/og/card";
import { tripFor, tripParams } from "@/lib/trip";
import { fromPrice } from "@/lib/price";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "A private Moroccan Mirage journey, day by day";

export function generateStaticParams() {
  return tripParams();
}

export default async function Image({ params }: { params: Promise<{ city: string; tourId: string }> | { city: string; tourId: string } }) {
  const { city, tourId } = await params;
  const t = tripFor(city, tourId)!;
  return ogCard({
    label: `${t.days} days, ${t.kindLabel.toLowerCase()}`,
    title: t.name,
    kicker: t.price ? fromPrice(t.price) : `${t.start === t.end ? `From ${t.start}` : `${t.start} to ${t.end}`}`,
    photo: t.hero,
  });
}
