/**
 * Where each place actually is — the one new piece of data the route maps need.
 *
 * Public geography, rounded to two decimals (about a kilometre), which is all a
 * country-scale drawing can show. Where a place is a stretch rather than a point
 * the coordinate is its centre of gravity for a traveller:
 *   - Erg Chebbi → Merzouga, where every route leaves the road
 *   - Dades → the gorge above Boumalne
 *   - Ziz → the gorges north of Errachidia
 *   - Skoura & the Valley of Roses → between the two, on the N10
 *   - Volubilis & Meknes → Volubilis
 *
 * No coastline and no border are drawn, on purpose: the map is only the places
 * and the roads between them, which is the part of Morocco the agency sells.
 */
export const COORDS: Record<string, [lat: number, lng: number]> = {
  "erg-chebbi": [31.1, -4.01],
  todra: [31.59, -5.59],
  dades: [31.45, -5.95],
  ziz: [32.05, -4.4],
  tichka: [31.28, -7.38],
  "ait-ben-haddou": [31.05, -7.13],
  ouarzazate: [30.92, -6.89],
  skoura: [31.13, -6.35],
  "azrou-cedars": [33.43, -5.22],
  imlil: [31.14, -7.92],
  marrakech: [31.63, -7.99],
  fes: [34.03, -5.0],
  rabat: [34.02, -6.84],
  volubilis: [34.07, -5.55],
  casablanca: [33.57, -7.59],
  essaouira: [31.51, -9.77],
  chefchaouen: [35.17, -5.27],
  tangier: [35.76, -5.83],
  ourika: [31.3, -7.75],
  agafay: [31.43, -8.2],
  ouzoud: [32.02, -6.72],
};

/** The drawing's frame, in degrees. Every place sits inside it with a margin. */
const BOUNDS = { west: -10.3, east: -3.5, south: 30.55, north: 36.2 };
/** Longitude degrees shrink with latitude; at ~33°N one is 0.84 of a latitude degree. */
const K = Math.cos((33.4 * Math.PI) / 180);

export const MAP_W = 1000;
export const MAP_H = Math.round((MAP_W * (BOUNDS.north - BOUNDS.south)) / ((BOUNDS.east - BOUNDS.west) * K));

/** Equirectangular projection into the map's own units (0…MAP_W, 0…MAP_H). */
export function project([lat, lng]: [number, number]): [number, number] {
  const x = ((lng - BOUNDS.west) / (BOUNDS.east - BOUNDS.west)) * MAP_W;
  const y = ((BOUNDS.north - lat) / (BOUNDS.north - BOUNDS.south)) * MAP_H;
  return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
}

export function xy(placeId: string): [number, number] | null {
  const c = COORDS[placeId];
  return c ? project(c) : null;
}
