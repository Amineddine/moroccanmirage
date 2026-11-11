import type { Metadata } from "next";
import TripPage from "@/components/lime/TripPage";
import { fromGrand } from "@/lib/trip";
import { GRAND_TRAVERSE } from "@/data/grand-traverse";

export const metadata: Metadata = {
  title: `${GRAND_TRAVERSE.name}: twelve days across Morocco, ${GRAND_TRAVERSE.dates}`,
  description: `${GRAND_TRAVERSE.subtitle} Set dates, ${GRAND_TRAVERSE.dates}, from $${GRAND_TRAVERSE.priceFrom.toLocaleString("en-US")} per person.`,
  alternates: { canonical: "/tours/the-grand-traverse" },
};

export default function GrandTraversePage() {
  return <TripPage t={fromGrand()} />;
}
