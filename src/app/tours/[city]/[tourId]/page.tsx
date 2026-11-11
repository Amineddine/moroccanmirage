import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TripPage from "@/components/lime/TripPage";
import { tripFor, tripParams } from "@/lib/trip";
import { fromPrice } from "@/lib/price";

export const dynamicParams = false;
export function generateStaticParams() {
  return tripParams();
}

const clip = (s: string, n = 155) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n - 1)).replace(/[,;—–-]\s*$/, "") + "…");

export async function generateMetadata({ params }: { params: Promise<{ city: string; tourId: string }> }): Promise<Metadata> {
  const { city, tourId } = await params;
  const t = tripFor(city, tourId);
  if (!t) return {};
  return {
    title: t.title === t.name ? `${t.name}, ${t.days} days` : t.title,
    description: clip(`${t.days}-day private journey from ${t.cityName}${t.price ? `, ${fromPrice(t.price).toLowerCase()}` : ""}. ${t.intro[0]}`),
    alternates: { canonical: t.href },
  };
}

export default async function Page({ params }: { params: Promise<{ city: string; tourId: string }> }) {
  const { city, tourId } = await params;
  const t = tripFor(city, tourId);
  if (!t) notFound();
  return <TripPage t={t} />;
}
