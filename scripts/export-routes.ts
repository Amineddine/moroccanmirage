// Exports what the map builder (plain Node, scripts/map/build-maps.mjs) needs from the
// site's TypeScript data: the derived route of every city tour and the Grand Traverse with
// each day's written drive figure, the day trips, place names, and one photograph per place.
// Run: npx tsx scripts/export-routes.ts (or `npm run maps`, which runs both steps).
// It must stay outside scripts/map, whose "type": "module" breaks the @/ imports.
import fs from "node:fs";
import { allRoutes } from "@/lib/routes";
import { COORDS } from "@/data/geo";
import { PLACES_BY_ID } from "@/data/places";
import { EXCURSIONS } from "@/data/excursions";
import { TOURS } from "@/data/tours";
import { enrichDay } from "@/data/itinerary-scenes";
import { GRAND_DAYS } from "@/data/grand-traverse";
import { tripName } from "@/data/names";
import { placePhotos } from "@/lib/photos";

const routes = allRoutes().map((r) => {
  const t = TOURS.find((x) => x.id === r.id);
  const drives = t ? t.itinerary.map((d) => enrichDay(d).drive ?? d.drive ?? "") : GRAND_DAYS.map((d) => d.drive ?? "");
  return { id: r.id, name: tripName(r.id, r.title), href: r.href, days: r.days, nights: r.nights, stops: r.stops, dayEnds: r.dayEnds, city: r.city, drives };
});
const names = Object.fromEntries(Object.values(PLACES_BY_ID).map((p) => [p.id, p.name]));
const photos = Object.fromEntries(
  Object.keys(PLACES_BY_ID)
    .map((id) => [id, placePhotos(id).slice(0, 3).map((p) => ({ src: p.src, alt: p.alt, cap: p.caption, w: p.width, h: p.height }))] as const)
    .filter(([, v]) => v.length),
);
const excursions = EXCURSIONS.map((e) => ({ id: e.id, title: e.title, location: e.location }));
fs.writeFileSync("scripts/map/cache/routes-export.json", JSON.stringify({ routes, coords: COORDS, names, photos, excursions }, null, 1));
console.log("routes", routes.length, "excursions", excursions.length, "places with photographs", Object.keys(photos).length);
