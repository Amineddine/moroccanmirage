// Engraved base map of Morocco, built once at build time into projected SVG path strings.
// Sources: Natural Earth 10m admin-0 (Morocco's own point of view), OSM rivers and railways,
// AWS terrain tiles (terrarium encoding) for relief.
import fs from 'fs';
import { geoConicConformal, geoPath } from 'd3-geo';
import { contours } from 'd3-contour';
import { PNG } from 'pngjs';
import simplify from 'simplify-js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Run from anywhere: sources/ (fetched, not committed) in, cache/base.json out.
const here = (...p) => path.join(path.dirname(fileURLToPath(import.meta.url)), ...p);

// Frame of the whole route set: Tangier to Tata, the Atlantic to Figuig.
const BOX = { west: -11.2, east: -0.85, south: 28.45, north: 35.95 };
// Lambert conformal conic, the family Morocco's own survey sheets use.
const proj = geoConicConformal().parallels([29.5, 35]).rotate([6, 0]);
// d3 wants clockwise exterior rings on the sphere.
const boxPoly = { type: 'Polygon', coordinates: [[[BOX.west, BOX.south], [BOX.west, BOX.north], [BOX.east, BOX.north], [BOX.east, BOX.south], [BOX.west, BOX.south]]] };
proj.fitWidth(1000, boxPoly);
// The conic turns the box into a trapezoid; keep the largest rectangle inside it.
const c = [[BOX.west, BOX.north], [BOX.east, BOX.north], [BOX.west, BOX.south], [BOX.east, BOX.south]].map(p => proj(p));
const R = { x0: Math.max(c[0][0], c[2][0]), x1: Math.min(c[1][0], c[3][0]), y0: Math.max(c[0][1], c[1][1]), y1: Math.min(c[2][1], c[3][1]) };
const k = 1000 / (R.x1 - R.x0);
proj.scale(proj.scale() * k).translate([(proj.translate()[0] - R.x0) * k, (proj.translate()[1] - R.y0) * k]);
const FRAME = { w: 1000, h: Math.round((R.y1 - R.y0) * k) };

const P = ([lon, lat]) => proj([lon, lat]);
const r1 = n => Math.round(n * 10) / 10;
const inBox = ([lon, lat], m = 0.6) => lon > BOX.west - m && lon < BOX.east + m && lat > BOX.south - m && lat < BOX.north + m;
const pathFromRings = (rings, closed, tol) => {
  let d = '';
  for (const ring of rings) {
    const s = simplify(ring.map(P).map(([x, y]) => ({ x, y })), tol, true);
    if (s.length < 2) continue;
    d += 'M' + s.map(p => r1(p.x) + ' ' + r1(p.y)).join('L') + (closed ? 'Z' : '');
  }
  return d;
};
const polysOf = g => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);

// 1. Land.
const countries = JSON.parse(fs.readFileSync(here('sources', 'mar.geojson')));
const land = {};
for (const f of countries.features) {
  const a3 = f.properties.ADM0_A3;
  if (!['MAR', 'DZA', 'ESP', 'PRT', 'GIB'].includes(a3)) continue;
  const rings = [];
  for (const poly of polysOf(f.geometry)) for (const ring of poly) if (ring.some(p => inBox(p, 2))) rings.push(ring);
  land[a3] = pathFromRings(rings, true, 0.3);
}

// 2. The Morocco–Algeria boundary: the run of Morocco's ring shared with Algeria's.
const mar = countries.features.find(f => f.properties.ADM0_A3 === 'MAR');
const dza = countries.features.find(f => f.properties.ADM0_A3 === 'DZA');
const key = p => p[0].toFixed(4) + ',' + p[1].toFixed(4);
const dzaPts = new Set();
for (const poly of polysOf(dza.geometry)) for (const ring of poly) for (const p of ring) dzaPts.add(key(p));
const runs = [];
for (const poly of polysOf(mar.geometry)) for (const ring of poly) {
  let run = [];
  for (const p of ring) {
    if (dzaPts.has(key(p)) && p[1] > BOX.south - 0.5) run.push(p);
    else { if (run.length > 1) runs.push(run); run = []; }
  }
  if (run.length > 1) runs.push(run);
}
const border = pathFromRings(runs, false, 0.3);

// 3. Relief from terrarium tiles at zoom 8 (~600 m per pixel here), smoothed into engraved contours.
const Z = 8, T = 256, x0 = 119, x1 = 127, y0 = 100, y1 = 107;
const GW = (x1 - x0 + 1) * T, GH = (y1 - y0 + 1) * T;
const grid = new Float32Array(GW * GH);
for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
  const png = PNG.sync.read(fs.readFileSync(here('sources', 'tiles', '8', `${x}_${y}.png`)));
  for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) {
    const q = (j * T + i) * 4;
    grid[((y - y0) * T + j) * GW + (x - x0) * T + i] = png.data[q] * 256 + png.data[q + 1] + png.data[q + 2] / 256 - 32768;
  }
}
const smooth = g => { const o = new Float32Array(g.length); for (let j = 1; j < GH - 1; j++) for (let i = 1; i < GW - 1; i++) { let s = 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) s += g[(j + dj) * GW + i + di]; o[j * GW + i] = s / 9; } return o; };
let sm = grid; for (let n = 0; n < 4; n++) sm = smooth(sm);
for (let q = 0; q < sm.length; q++) if (sm[q] < 0) sm[q] = 0;
const LEVELS = [1000, 1250, 1500, 1750, 2000, 2250, 2500, 2750, 3000, 3250, 3500, 3750];
const toLonLat = ([gx, gy]) => {
  const X = x0 + gx / T, Y = y0 + gy / T;
  const n = Math.PI - 2 * Math.PI * Y / 2 ** Z;
  return [X / 2 ** Z * 360 - 180, 180 / Math.PI * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)))];
};
const relief = {};
for (const cc of contours().size([GW, GH]).thresholds(LEVELS)(sm)) {
  const rings = [];
  for (const poly of cc.coordinates) for (const ring of poly) {
    if (ring.length < 40) continue;
    const ll = ring.map(toLonLat);
    if (ll.some(p => inBox(p, 0.2))) rings.push(ll);
  }
  relief[cc.value] = pathFromRings(rings, true, 0.5);
}

// 4. Rivers (OSM relations, selected by name).
const rv = JSON.parse(fs.readFileSync(here('sources', 'rivers-osm.json')));
const riverLines = rv.elements.filter(e => e.type === 'way' && e.geometry).map(e => e.geometry.map(g => [g.lon, g.lat])).filter(l => l.some(p => inBox(p, 0)));
const rivers = pathFromRings(riverLines, false, 0.6);

// 5. Railways (OSM main and branch lines), very fine context.
const rl = JSON.parse(fs.readFileSync(here('sources', 'rail.json')));
const rail = pathFromRings(rl.elements.filter(e => e.geometry).map(e => e.geometry.map(g => [g.lon, g.lat])), false, 0.5);

const base = {
  frame: FRAME, box: BOX,
  proj: { parallels: [29.5, 35], rotate: [6, 0], scale: proj.scale(), translate: proj.translate() },
  land, border, relief, rivers, rail,
};
fs.writeFileSync(here('cache', 'base.json'), JSON.stringify(base));
const kb = o => (JSON.stringify(o).length / 1024).toFixed(0) + 'KB';
console.log('frame', FRAME, 'land', kb(land), 'relief', kb(relief), 'rivers', kb(rivers), 'rail', kb(rail));
