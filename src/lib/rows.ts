import type { TripRowData } from "@/components/fs/Blocks";
import { GRAND_TRAVERSE } from "@/data/grand-traverse";
import { REGIONS } from "@/data/places";
import { tripName } from "@/data/names";
import { routeSummary, type RouteLine } from "@/lib/routes";

/** A route as a row on the departures board. */
export function tripRow(r: RouteLine): TripRowData {
  const sig = r.id === "grand-traverse";
  return {
    id: r.id,
    href: r.href,
    days: r.days,
    nights: r.nights,
    name: tripName(r.id, r.title),
    route: routeSummary(r.stops),
    meta: [sig ? "Set dates · April 2027" : `From ${r.cityName}`, ...r.regions.map((x) => REGIONS[x].replace(/^The /, ""))].join(" · "),
    price: sig ? `US$${GRAND_TRAVERSE.priceFrom.toLocaleString("en-US")} per person` : "Priced for your group",
    sig,
  };
}

export const tripRows = (routes: RouteLine[]) => routes.map(tripRow);
