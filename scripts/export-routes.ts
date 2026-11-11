// Exports the derived route of every city tour, the Grand Traverse and the day trips,
// so the map builder (plain Node) can route them. Run: npx tsx scripts/export-routes.ts
import fs from "node:fs";
import { allRoutes } from "@/lib/routes";
import { COORDS } from "@/data/geo";
import { PLACES_BY_ID } from "@/data/places";
import { EXCURSIONS } from "@/data/excursions";
const routes = allRoutes().map((r) => ({ id: r.id, days: r.days, stops: r.stops, dayEnds: r.dayEnds, city: r.city }));
const names = Object.fromEntries(Object.keys(COORDS).map((id) => [id, PLACES_BY_ID[id]?.name ?? id]));
const excursions = EXCURSIONS.map((e) => ({ id: e.id, title: e.title }));
fs.writeFileSync("scripts/map/cache/routes-export.json", JSON.stringify({ routes, coords: COORDS, names, excursions }, null, 1));
console.log("routes", routes.length, "excursions", excursions.length);
