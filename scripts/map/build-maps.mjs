// Builds every journey map, the overview map and the server-rendered leg figures.
//
//   npm run maps    (= npx tsx scripts/export-routes.ts && node scripts/map/build-maps.mjs)
//
// Inputs: cache/routes-export.json (city tours, the Grand Traverse, day trips, place names
// and photographs, exported from the site's TypeScript data), content/journeys/*.json,
// cache/base.json (the engraved base, already projected), gazetteer.mjs.
// Outputs: public/maps/<id>.json (JourneyMap), public/maps/overview.json (OverviewMap),
// src/generated/route-stats.json (src/lib/trip.ts), docs/haute/distances.md (the log).
//
// Road legs are routed by OSRM through each day's own via-points (cached in
// cache/osrm-cache.json, so a rebuild needs no network unless a leg is new). Rail legs run
// along OpenStreetMap track (railgraph.mjs). Walks, camel rides and desert tracks are drawn
// through their via-points and never routed as roads: walks are counted in hours.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { geoConicConformal } from 'd3-geo';
import { PNG } from 'pngjs';
import simplify from 'simplify-js';
import { GAZ } from './gazetteer.mjs';
import { railRoute, hav } from './railgraph.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');
const here = (...p) => path.join(HERE, ...p);
const root = (...p) => path.join(ROOT, ...p);
const readJSON = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const EX = readJSON(here('cache', 'routes-export.json'));
const base = readJSON(here('cache', 'base.json'));
const proj = geoConicConformal().parallels(base.proj.parallels).rotate(base.proj.rotate).scale(base.proj.scale).translate(base.proj.translate);
const P = ([lat, lon]) => proj([lon, lat]);
const r1 = (n) => Math.round(n * 10) / 10;
const KM_MI = 0.621371;

// ─── Places ───────────────────────────────────────────────────────────────
// Site place ids (src/data/geo.ts) that the gazetteer holds under another id.
const ALIAS = { 'erg-chebbi': 'merzouga', todra: 'todra-gorge', dades: 'dades-gorge', 'azrou-cedars': 'azrou', ziz: 'ziz-gorges' };
const SITE_OF = Object.fromEntries(Object.entries(ALIAS).map(([s, g]) => [g, s]));
// Map labels are short; the site's long place names stay on its pages.
const SHORT = { skoura: 'Skoura', volubilis: 'Volubilis', 'azrou-cedars': 'Azrou', 'mhamid': "M'Hamid", 'akka-nait-sidi': 'Tissint', 'ait-bouguemez': 'Aït Bouguemez', 'fort-bou-jerif': 'Fort Bou-Jerif' };
// Mountain passes, with their signposted height.
const PASS = { tichka: 2260, 'tizi-n-test': 2092 };

function place(id) {
  const g = GAZ[id] ?? GAZ[ALIAS[id]];
  const ll = g?.ll ?? EX.coords[id];
  if (!ll) throw new Error(`No coordinate for "${id}": add it to scripts/map/gazetteer.mjs`);
  return { id, name: SHORT[id] ?? EX.names[id] ?? g.name, ll };
}
// The site files its Rissani photographs under the Ziz: they belong on Rissani's pin, not on the gorges'.
const PHOTO_PLACE = { rissani: 'ziz', ziz: null, 'ziz-gorges': null };
const photoOf = (id) => {
  const key = id in PHOTO_PLACE ? PHOTO_PLACE[id] : SITE_OF[id] ?? id;
  const p = key ? EX.photos[key]?.[0] : null;
  return p ? { src: p.src, alt: p.alt, cap: p.cap, w: p.w, h: p.h } : undefined;
};

// ─── Geometry sources ─────────────────────────────────────────────────────
const decode = (str, prec = 6) => {
  let i = 0, lat = 0, lon = 0;
  const f = 10 ** prec, out = [];
  while (i < str.length) {
    for (const k of [0, 1]) {
      let b, s = 0, r = 0;
      do { b = str.charCodeAt(i++) - 63; r |= (b & 0x1f) << s; s += 5; } while (b >= 0x20);
      const d = r & 1 ? ~(r >> 1) : r >> 1;
      if (k === 0) lat += d; else lon += d;
    }
    out.push([lat / f, lon / f]);
  }
  return out;
};

const OSRM = here('cache', 'osrm-cache.json');
const osrm = fs.existsSync(OSRM) ? readJSON(OSRM) : {};
let osrmNew = 0;
const llKey = (id) => { const [la, lo] = place(id).ll; return lo + ',' + la; };
const dedupe = (ids) => ids.filter((id, i) => i === 0 || llKey(id) !== llKey(ids[i - 1]));

async function road(ids) {
  const via = dedupe(ids);
  const key = via.map(llKey).join(';');
  if (!osrm[key]) {
    const url = `https://router.project-osrm.org/route/v1/driving/${key}?overview=full&geometries=polyline6`;
    const r = await (await fetch(url, { headers: { 'User-Agent': 'moroccanmirage-map-build/1.0' } })).json();
    if (r.code !== 'Ok') throw new Error(`OSRM ${r.code} for ${via.join(' > ')}`);
    osrm[key] = { km: r.routes[0].distance / 1000, min: r.routes[0].duration / 60, geometry: r.routes[0].geometry, legs: r.routes[0].legs.map((l) => ({ km: l.distance / 1000, min: l.duration / 60 })) };
    osrmNew++;
    fs.writeFileSync(OSRM, JSON.stringify(osrm));
    await sleep(1100);
  }
  const c = osrm[key];
  return { pts: decode(c.geometry), km: c.km, min: c.min };
}

/** A small walking loop around a point, for a walk that returns to where it began. */
const loopAround = ([la, lo], r = 0.014) => Array.from({ length: 13 }, (_, k) => { const a = (k / 12) * 2 * Math.PI; return [la + r * 0.75 * Math.sin(a), lo + r * Math.cos(a) - r]; });

async function legGeometry(leg) {
  if (leg.mode === 'road') {
    const r = await road(leg.via);
    return { pts: r.pts, routedKm: r.km, routedMin: r.min };
  }
  if (leg.mode === 'rail') {
    const r = railRoute(leg.via[0], leg.via[leg.via.length - 1]);
    return { pts: r.path, routedKm: r.km };
  }
  // On foot, by camel, desert tracks: through the via-points as given.
  const via = dedupe(leg.via).map((id) => place(id).ll);
  return { pts: via.length === 1 ? loopAround(via[0]) : via };
}

// ─── Elevation (terrarium tiles, z11, about 65 m a pixel here) ─────────────
const Z = 11, tiles = new Map();
async function tile(x, y) {
  const k = `${x}_${y}`;
  if (tiles.has(k)) return tiles.get(k);
  const dir = here('sources', 'tiles', String(Z)), f = path.join(dir, `${k}.png`);
  if (!fs.existsSync(f)) {
    fs.mkdirSync(dir, { recursive: true });
    const r = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${x}/${y}.png`);
    if (!r.ok) throw new Error(`terrain tile ${k}: ${r.status}`);
    fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
  }
  const png = PNG.sync.read(fs.readFileSync(f));
  tiles.set(k, png);
  return png;
}
async function elevation([lat, lon]) {
  const n = 2 ** Z, X = ((lon + 180) / 360) * n, rr = (lat * Math.PI) / 180;
  const Y = ((1 - Math.log(Math.tan(rr) + 1 / Math.cos(rr)) / Math.PI) / 2) * n;
  const png = await tile(Math.floor(X), Math.floor(Y));
  const i = Math.floor((X % 1) * 256), j = Math.floor((Y % 1) * 256), q = (j * 256 + i) * 4;
  return png.data[q] * 256 + png.data[q + 1] + png.data[q + 2] / 256 - 32768;
}
const cumulative = (pts) => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + hav(pts[i - 1], pts[i])); return c; };
async function profileOf(pts, viaIds) {
  const cum = cumulative(pts), total = cum[cum.length - 1];
  const step = Math.max(0.5, total / 260);
  const points = [];
  for (let i = 0, next = 0; i < pts.length; i++) {
    if (cum[i] >= next || i === pts.length - 1) { points.push([r1(cum[i]), Math.round(await elevation(pts[i]))]); next = cum[i] + step; }
  }
  const marks = [];
  for (const id of dedupe(viaIds)) {
    const ll = place(id).ll;
    let bi = 0, bd = Infinity;
    pts.forEach((p, i) => { const d = hav(p, ll); if (d < bd) (bd = d), (bi = i); });
    marks.push(PASS[id] ? [place(id).name, r1(cum[bi]), PASS[id]] : [place(id).name, r1(cum[bi])]);
  }
  return { points, marks };
}

// ─── Projected drawing helpers ────────────────────────────────────────────
const projected = (pts) => pts.map(P);
const simp = (xy, tol) => (tol > 0 && xy.length > 2 ? simplify(xy.map(([x, y]) => ({ x, y })), tol, true).map((p) => [p.x, p.y]) : xy);
const dOf = (xy, closed = false) => 'M' + xy.map(([x, y]) => r1(x) + ' ' + r1(y)).join('L') + (closed ? 'Z' : '');
const lengthOf = (xy) => { let L = 0; for (let i = 1; i < xy.length; i++) L += Math.hypot(xy[i][0] - xy[i - 1][0], xy[i][1] - xy[i - 1][1]); return L; };

/** "M1 2L3 4Z…" → rings of [x, y]. */
const parseD = (d) =>
  (d || '').split('M').filter(Boolean).map((seg) => ({
    closed: /Z\s*$/.test(seg),
    pts: seg.replace(/Z/g, '').split('L').map((p) => p.trim().split(/\s+/).map(Number)),
  }));
const BASE = {
  mar: parseD(base.land.MAR),
  others: parseD((base.land.DZA || '') + (base.land.ESP || '') + (base.land.PRT || '') + (base.land.GIB || '')),
  border: parseD(base.border),
  rivers: parseD(base.rivers),
  relief: Object.fromEntries(Object.entries(base.relief).map(([k, d]) => [k, parseD(d)])),
};

/** Sutherland–Hodgman: a filled ring clipped to the rectangle. */
function clipPoly(pts, R) {
  const edges = [
    [(p) => p[0] >= R.x0, (a, b) => { const t = (R.x0 - a[0]) / (b[0] - a[0]); return [R.x0, a[1] + t * (b[1] - a[1])]; }],
    [(p) => p[0] <= R.x1, (a, b) => { const t = (R.x1 - a[0]) / (b[0] - a[0]); return [R.x1, a[1] + t * (b[1] - a[1])]; }],
    [(p) => p[1] >= R.y0, (a, b) => { const t = (R.y0 - a[1]) / (b[1] - a[1]); return [a[0] + t * (b[0] - a[0]), R.y0]; }],
    [(p) => p[1] <= R.y1, (a, b) => { const t = (R.y1 - a[1]) / (b[1] - a[1]); return [a[0] + t * (b[0] - a[0]), R.y1]; }],
  ];
  let out = pts;
  for (const [inside, cut] of edges) {
    const inp = out;
    out = [];
    if (!inp.length) break;
    let s = inp[inp.length - 1];
    for (const e of inp) {
      if (inside(e)) { if (!inside(s)) out.push(cut(s, e)); out.push(e); }
      else if (inside(s)) out.push(cut(s, e));
      s = e;
    }
  }
  return out;
}

/** Liang–Barsky: a line cut into the runs that lie inside the rectangle. */
function clipLine(pts, R) {
  const runs = [];
  let cur = null;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    let t0 = 0, t1 = 1, ok = true;
    for (const [p, q] of [[-dx, a[0] - R.x0], [dx, R.x1 - a[0]], [-dy, a[1] - R.y0], [dy, R.y1 - a[1]]]) {
      if (p === 0) { if (q < 0) { ok = false; break; } continue; }
      const t = q / p;
      if (p < 0) { if (t > t1) { ok = false; break; } if (t > t0) t0 = t; }
      else { if (t < t0) { ok = false; break; } if (t < t1) t1 = t; }
    }
    if (!ok) { if (cur) runs.push(cur), (cur = null); continue; }
    const A = t0 === 0 ? a : [a[0] + t0 * dx, a[1] + t0 * dy];
    const B = t1 === 1 ? b : [a[0] + t1 * dx, a[1] + t1 * dy];
    if (!cur || t0 > 0) { if (cur) runs.push(cur); cur = [A]; }
    cur.push(B);
    if (t1 < 1) runs.push(cur), (cur = null);
  }
  if (cur) runs.push(cur);
  return runs;
}

/** The engraved base, clipped to a frame and thinned to what that frame can show. */
function layersFor([x, y, w, h], { reliefLevels } = {}) {
  const m = Math.max(w, h) * 0.08;
  const R = { x0: x - m, y0: y - m, x1: x + w + m, y1: y + h + m };
  const tol = Math.max(0, w / 1400);
  const minSize = w / 260;
  const big = (xy) => { let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity; for (const [px, py] of xy) (a = Math.min(a, px)), (b = Math.max(b, px)), (c = Math.min(c, py)), (d = Math.max(d, py)); return b - a > minSize || d - c > minSize; };
  const fill = (rings) => rings.map((r) => clipPoly(r.pts, R)).filter((xy) => xy.length > 2 && big(xy)).map((xy) => dOf(simp(xy, tol), true)).join('');
  const line = (rings) => rings.flatMap((r) => clipLine(r.closed ? [...r.pts, r.pts[0]] : r.pts, R)).filter((xy) => xy.length > 1 && big(xy)).map((xy) => dOf(simp(xy, tol))).join('');
  const relief = {};
  for (const [k, rings] of Object.entries(BASE.relief)) {
    if (reliefLevels && !reliefLevels.includes(+k)) continue;
    const d = line(rings);
    if (d) relief[k] = d;
  }
  return { mar: fill(BASE.mar), others: fill(BASE.others), border: line(BASE.border), rivers: line(BASE.rivers), relief };
}

/** A frame round everything drawn: padded, never too small, landscape between 1.2:1 and 1.6:1. */
function frameFor(xy, { minW = 130 } = {}) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const [x, y] of xy) (x0 = Math.min(x0, x)), (x1 = Math.max(x1, x)), (y0 = Math.min(y0, y)), (y1 = Math.max(y1, y));
  const span = Math.max(x1 - x0, y1 - y0);
  let w = x1 - x0 + span * 0.3 + 16, h = y1 - y0 + span * 0.22 + 14;
  w = Math.max(w, minW);
  if (w / h < 1.2) w = h * 1.2;
  if (w / h > 1.6) h = w / 1.6;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return [r1(cx - w / 2), r1(cy - h / 2), r1(w), r1(h)];
}

/** Labels beside their pins, placed where they cover the fewest other labels, pins and lines. */
function placeLabels(stops, lines, vb) {
  const k = vb[2] / 600; // map units per screen pixel, for a map about 600 px wide
  const pins = stops.map((s) => ({ x0: s.x - 7 * k, x1: s.x + 7 * k, y0: s.y - 7 * k, y1: s.y + 7 * k }));
  const pts = lines.flatMap((xy) => xy.filter((_, i) => i % 2 === 0));
  const placed = [];
  const area = (b) => (b.x1 - b.x0) * (b.y1 - b.y0);
  const ov = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
  const rank = { overnight: 0, visit: 1, pass: 2, via: 3 };
  const C = [[1, 0], [-1, 0], [0, -1], [0, 1], [1, -1], [-1, -1], [1, 1], [-1, 1]];
  for (const s of [...stops].sort((a, b) => rank[a.kind] - rank[b.kind])) {
    const fs = s.kind === 'via' || s.kind === 'pass' ? 11.5 : 13;
    const w = (s.name.length * fs * 0.55 + 2) * k, h = fs * 1.15 * k;
    let best = null, bs = Infinity;
    C.forEach(([dx, dy], ci) => {
      const x0 = dx > 0 ? s.x + 12 * k : dx < 0 ? s.x - 12 * k - w : s.x - w / 2;
      const y0 = dy > 0 ? s.y + 11 * k : dy < 0 ? s.y - 11 * k - h : s.y - h / 2;
      const b = { x0, y0, x1: x0 + w, y1: y0 + h };
      let sc = ci * 0.5;
      for (const o of placed) sc += (1000 * ov(b, o)) / area(b);
      for (const o of pins) sc += (400 * ov(b, o)) / area(b);
      for (const [px, py] of pts) if (px > b.x0 && px < b.x1 && py > b.y0 && py < b.y1) sc += 6;
      if (b.x0 < vb[0] || b.x1 > vb[0] + vb[2] || b.y0 < vb[1] || b.y1 > vb[1] + vb[3]) sc += 800;
      if (sc < bs) (bs = sc), (best = { dx, dy, b });
    });
    s.label = [best.dx, best.dy];
    placed.push(best.b);
  }
}

// ─── Figures ──────────────────────────────────────────────────────────────
const fmtHours = (x) => { const h = Math.floor(x), m = Math.round((x - h) * 60); return m ? (h ? `${h} h ${String(m).padStart(2, '0')}` : `${m} min`) : `${h} h`; };
const aboutMin = (min) => { const q = Math.max(15, Math.round(min / 15) * 15); return `about ${fmtHours(q / 60)}`; };
/** The site's own written figure: "approx. 560 km / ~9h with stops", "approx. 55 mi / ~1h". */
function parseDrive(s) {
  if (!s) return null;
  const km = s.match(/([\d,.]+)\s*km\b/i), mi = s.match(/([\d,.]+)\s*mi\b/i), hr = s.match(/~\s*([\d.]+)(?:\s*[–-]\s*([\d.]+))?\s*h/i);
  const n = (x) => +x.replace(/,/g, '');
  return {
    raw: s,
    km: km ? n(km[1]) : mi ? Math.round(n(mi[1]) / KM_MI) : null,
    time: hr ? `about ${fmtHours(+hr[1])}${hr[2] ? ` to ${fmtHours(+hr[2])}` : ''}${/with stops|incl\. breaks/i.test(s) ? ' with stops' : ''}` : null,
  };
}

// ─── The trips ────────────────────────────────────────────────────────────
// Day trips: where each one starts, and the road it takes. They come back the same way.
const DAY_TRIPS = {
  imlil: ['marrakech', 'asni', 'imlil'],
  ourika: ['marrakech', 'setti-fatma'],
  agafay: ['marrakech', 'agafay'],
  // A twelve-hour day in the source; only Fes (about 200 km each way) fits it. Assumed, logged.
  chefchaouen: ['fes', 'chefchaouen'],
  essaouira: ['marrakech', 'essaouira'],
  'ait-ben-haddou': ['marrakech', 'tichka', 'ait-ben-haddou'],
  ouzoud: ['marrakech', 'ouzoud'],
  'quad-palmeraie': ['marrakech', 'palmeraie'],
};

// Days the site's route derivation (src/lib/routes.ts) cannot express, because it knows only
// the places that have pages: Midelt, Erfoud, Asilah, Meknes and Beni Mellal are not among
// them. Each line is the day's own description as via-points; logged as "line corrected".
const MIDELT_DAY = ['erg-chebbi', 'erfoud', 'errachidia', 'ziz', 'midelt'];
const MIDELT_FES = ['midelt', 'azrou-cedars', 'ifrane', 'fes'];
const VIA_MEKNES = ['chefchaouen', 'volubilis', 'meknes', 'fes'];
const LINE_FIX = {
  'grand-traverse': { 5: ['fes', 'ifrane', 'azrou-cedars', 'midelt', 'ziz', 'erfoud'], 6: ['erfoud', 'erg-chebbi'] },
  'marrakech-6-days': { 6: ['fes', 'ifrane', 'azrou-cedars', 'beni-mellal', 'marrakech'] },
  'marrakech-10-days': { 3: ['marrakech', 'tichka', 'ait-ben-haddou', 'ouarzazate'], 4: ['ouarzazate', 'skoura', 'dades'] },
  'casablanca-6-days': { 2: ['casablanca', 'rabat', 'meknes', 'fes'] },
  'casablanca-15-days': { 5: VIA_MEKNES },
  'tangier-10-days': { 4: VIA_MEKNES },
  'tangier-12-days': { 11: ['casablanca', 'rabat', 'asilah'], 12: ['asilah', 'tangier'] },
  'fes-4-days-desert': { 3: MIDELT_DAY, 4: MIDELT_FES },
  'fes-10-days': { 9: MIDELT_DAY, 10: MIDELT_FES },
};

const trips = [];
for (const r of EX.routes) {
  const days = [];
  for (let n = 1; n <= r.days; n++) {
    const a = n === 1 ? 0 : r.dayEnds[n - 2], b = r.dayEnds[n - 1];
    const fix = LINE_FIX[r.id]?.[n];
    const via = fix ?? (b > a ? r.stops.slice(a, b + 1) : null);
    days.push({ day: n, stop: fix ? fix[fix.length - 1] : r.stops[b], legs: via ? [{ mode: 'road', via, written: parseDrive(r.drives[n - 1]), fixed: !!fix }] : [] });
  }
  trips.push({ id: r.id, name: r.name, href: r.href, source: 'site', start: r.stops[0], nights: r.nights, days });
}
const JDIR = root('content', 'journeys');
const journeys = fs.existsSync(JDIR) ? fs.readdirSync(JDIR).filter((f) => f.endsWith('.json')).map((f) => readJSON(path.join(JDIR, f))) : [];
for (const j of journeys) {
  const start = j.itinerary[0].legs[0]?.via[0] ?? j.itinerary[0].stop;
  trips.push({
    id: j.slug, name: j.name, href: `/tours/${j.city}/${j.slug}`, source: 'journey', start, nights: j.nights,
    days: j.itinerary.map((d) => ({ day: d.day, stop: d.stop, meals: d.meals, lodging: d.lodging, legs: d.legs, altitude: d.altitude })),
    profile: j.profile,
  });
}
for (const e of EX.excursions) {
  const via = DAY_TRIPS[e.id];
  if (!via) { console.warn(`! no route for the day trip "${e.id}": add it to DAY_TRIPS`); continue; }
  trips.push({ id: e.id, name: e.title, href: `/excursions/${e.id}`, source: 'day', start: via[0], nights: 0, days: [{ day: 1, stop: via[via.length - 1], legs: [{ mode: 'road', via, each: true }] }] });
}
const ids = new Set();
for (const t of trips) { if (ids.has(t.id)) throw new Error(`Two maps would share the id "${t.id}"`); ids.add(t.id); }

// ─── Build ────────────────────────────────────────────────────────────────
const log = [];
const stats = {};
const overviewLines = [];
fs.mkdirSync(root('public', 'maps'), { recursive: true });

for (const t of trips) {
  const legsOut = [], allXY = [], lineXY = [], dayStats = {};
  const stopMap = new Map();
  const addStop = (id, day, kind) => {
    const p = place(id);
    const s = stopMap.get(id) ?? { id, name: p.name, ll: p.ll, kinds: new Set(), days: new Set() };
    s.kinds.add(kind);
    s.days.add(day);
    stopMap.set(id, s);
  };
  addStop(t.start, 1, 'start');
  let profile = null;
  for (const d of t.days) {
    const views = [];
    for (const leg of d.legs) {
      const g = await legGeometry(leg);
      const xy = projected(g.pts);
      allXY.push(...xy);
      // Shown figure: the written one where it holds within 10% of the route, the route's where it does not.
      let km = leg.km, time = leg.time, estimate = leg.estimate;
      const routed = g.routedKm != null ? Math.round(g.routedKm) : null;
      const entry = { id: t.id, source: t.source, day: d.day, mode: leg.mode, via: leg.via.map((v) => place(v).name).join(' > '), written: null, routed, shown: null, note: '' };
      if (t.source === 'site' || t.source === 'day') {
        const w = leg.written;
        if (w?.km) {
          const diff = (routed - w.km) / w.km;
          entry.written = w.km;
          if (Math.abs(diff) <= 0.1) (km = w.km), (time = w.time ?? aboutMin(g.routedMin)), (entry.note = 'written figure kept');
          else (km = routed), (time = aboutMin(g.routedMin)), (entry.note = `written ${w.raw} replaced (${diff > 0 ? '+' : ''}${Math.round(diff * 100)}%)`);
        } else (km = routed), (time = aboutMin(g.routedMin)), (entry.note = w ? `no distance in "${w.raw}": routed` : 'routed');
        if (leg.fixed) entry.note = `line corrected; ${entry.note}`;
      } else if (routed != null && km) {
        const diff = (routed - km) / km;
        entry.written = km;
        entry.note = Math.abs(diff) > 0.1 ? `CHECK: routed differs by ${Math.round(diff * 100)}%` : 'agrees with the route';
      } else if (routed != null && leg.mode === 'road') {
        // A road leg the journey leaves without a figure (a transfer to a trailhead): the route's.
        (km = routed), (time = time ?? aboutMin(g.routedMin)), (entry.note = 'no figure in the journey: routed');
      }
      entry.shown = leg.mode === 'foot' ? leg.hours : km;
      log.push(entry);
      const view = { mode: leg.mode };
      if (leg.mode !== 'foot' && km) view.km = km;
      if (time) view.time = time;
      if (leg.hours) view.hours = leg.hours;
      if (estimate) view.estimate = true;
      if (leg.loop) view.loop = true;
      if (leg.each) view.each = true;
      views.push(view);
      // Stops along the leg.
      const via = dedupe(leg.via);
      via.forEach((id, i) => {
        if (i === 0) return addStop(id, d.day, 'via');
        const last = i === via.length - 1;
        addStop(id, d.day, PASS[id] ? 'pass' : last && leg.each ? 'visit' : last ? 'end' : 'via');
      });
      // The drawing.
      const tol = leg.mode === 'road' || leg.mode === 'rail' ? 0.25 : 0;
      const sxy = simp(xy, tol);
      lineXY.push(sxy);
      legsOut.push({
        day: d.day, mode: leg.mode, d: dOf(sxy), len: r1(lengthOf(sxy)),
        ...(leg.mode === 'foot' ? { walk: true } : km ? { km: leg.each ? km * 2 : km } : {}),
      });
      // The elevation profile: the first road day over a high pass, unless the journey names its own.
      const wantProfile = t.profile ? t.profile.day === d.day && leg.mode === (t.profile.mode ?? 'road') : !profile && leg.mode === 'road' && via.some((id) => PASS[id]);
      if (wantProfile && !profile) profile = { day: d.day, ...(await profileOf(g.pts, leg.each ? via : via)) };
    }
    dayStats[String(d.day)] = views;
    if (d.stop) addStop(d.stop, d.day, d.day <= t.nights ? 'overnight' : 'end');
  }
  // Journeys that name their own profile marks (the walks: the guide's altitudes) add them.
  if (profile && t.profile?.marks) profile.marks = t.profile.marks;

  // Stops: kind and note.
  const lastDay = t.days[t.days.length - 1].day;
  const stops = [...stopMap.values()].map((s) => {
    const [x, y] = P(s.ll);
    const days = [...s.days].sort((a, b) => a - b);
    const nightsHere = t.days.filter((d) => d.day <= t.nights && d.stop === s.id).length;
    const kind = nightsHere ? 'overnight' : s.kinds.has('pass') ? 'pass' : s.kinds.has('visit') ? 'visit' : s.kinds.has('start') || s.kinds.has('end') ? 'overnight' : 'via';
    const out = { id: s.id, name: s.name, x: r1(x), y: r1(y), kind, days, label: [1, 0] };
    if (PASS[s.id]) out.note = `${s.name}, ${PASS[s.id].toLocaleString('en-US')} m (${(Math.round((PASS[s.id] * 3.28084) / 5) * 5).toLocaleString('en-US')} ft)`;
    else if (t.source === 'day' && s.id === t.start) out.note = 'Pick-up and return';
    else if (!nightsHere && s.kinds.has('start')) out.note = 'Start';
    else if (!nightsHere && s.kinds.has('end') && days.includes(lastDay)) out.note = 'End of the journey';
    else if (kind === 'visit') out.note = 'Visited';
    if ((GAZ[s.id] ?? GAZ[ALIAS[s.id]])?.approx) out.note = out.note ? `${out.note}; position approximate` : 'Position approximate';
    if (nightsHere) {
      out.nights = nightsHere;
      const first = t.days.find((d) => d.day <= t.nights && d.stop === s.id);
      if (first?.meals?.length) out.meals = Array.isArray(first.meals) ? first.meals.join(', ').replace(/, ([^,]*)$/, ' and $1') : first.meals;
      if (first?.lodging) out.lodging = first.lodging;
    }
    const ph = photoOf(s.id);
    if (ph) out.photo = ph;
    return out;
  });
  const stopOfDay = Object.fromEntries(t.days.filter((d) => d.stop).map((d) => [String(d.day), d.stop]));

  if (!legsOut.length) { console.warn(`! ${t.id}: no legs, no map`); continue; }
  const viewBox = frameFor([...allXY, ...stops.map((s) => [s.x, s.y])], { minW: t.source === 'day' ? 150 : 130 });
  placeLabels(stops, lineXY, viewBox);
  const data = { viewBox, layers: layersFor(viewBox), legs: legsOut, stops, stopOfDay, ...(profile ? { profile } : {}) };
  fs.writeFileSync(root('public', 'maps', `${t.id}.json`), JSON.stringify(data));
  stats[t.id] = {
    days: dayStats,
    ...(profile ? { profileDay: profile.day } : {}),
    ...(t.source === 'day' ? { from: place(t.start).name } : {}),
    // The site's own tours: where each night is spent, from the corrected route (src/lib/trip.ts shows it).
    ...(t.source === 'site' ? { overnight: Object.fromEntries(t.days.filter((d) => d.day <= t.nights).map((d) => [String(d.day), place(d.stop).name])) } : {}),
  };
  if (t.source !== 'day') {
    // Legs that meet run on as one line; a leg that starts elsewhere (after a there-and-back or a walk) starts a new one.
    const runs = [];
    for (const xy of lineXY) {
      const prev = runs[runs.length - 1], end = prev?.[prev.length - 1];
      if (end && Math.hypot(end[0] - xy[0][0], end[1] - xy[0][1]) < 1.5) prev.push(...xy.slice(1));
      else runs.push([...xy]);
    }
    overviewLines.push({ id: t.id, name: t.name, href: t.href, days: t.days.length, runs, xy: runs.flat() });
  }
}

// The overview: every journey on one country-wide map.
{
  const vb = [0, 0, base.frame.w, base.frame.h];
  const runsD = (runs, tol) => runs.map((xy) => simp(xy, tol)).filter((xy) => xy.length > 1);
  const lines = overviewLines.map((l) => { const rs = runsD(l.runs, 0.7); return { id: l.id, name: l.name, href: l.href, d: rs.map((xy) => dOf(xy)).join(''), len: r1(rs.reduce((a, xy) => a + lengthOf(xy), 0)) }; });
  const LAB = [['tangier', 'end', -6, 2], ['rabat', 'end', -6, 4], ['casablanca', 'end', -6, 4], ['fes', 'start', 6, 4], ['oujda', 'end', -6, -4], ['marrakech', 'end', -6, 4], ['essaouira', 'start', 7, 16], ['agadir', 'start', 7, 14], ['ouarzazate', 'end', -6, 12], ['merzouga', 'start', 7, 4], ['figuig', 'end', -6, 12], ['zagora', 'start', 6, 10]];
  const labels = LAB.map(([id, a, dx, dy]) => { const [x, y] = P(place(id).ll); return { name: place(id).name, x: r1(x + dx), y: r1(y + dy), a }; });
  const data = { viewBox: vb, layers: layersFor(vb, { reliefLevels: [1000, 1500, 2000, 2500, 3000, 3500] }), lines, labels };
  fs.writeFileSync(root('public', 'maps', 'overview.json'), JSON.stringify(data));

  // The home page hero: the country's outline and every journey, light enough to draw over the photograph.
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const l of overviewLines) for (const [x, y] of l.xy) (x0 = Math.min(x0, x)), (x1 = Math.max(x1, x)), (y0 = Math.min(y0, y)), (y1 = Math.max(y1, y));
  const pad = 30, hvb = [r1(x0 - pad), r1(y0 - pad), r1(x1 - x0 + 2 * pad), r1(y1 - y0 + 2 * pad)];
  const R = { x0: hvb[0], y0: hvb[1], x1: hvb[0] + hvb[2], y1: hvb[1] + hvb[3] };
  const outline = BASE.mar.flatMap((r) => clipLine([...r.pts, r.pts[0]], R)).filter((xy) => xy.length > 8).map((xy) => dOf(simp(xy, 1.4))).join('');
  const border = BASE.border.flatMap((r) => clipLine(r.pts, R)).map((xy) => dOf(simp(xy, 1.4))).join('');
  const heroLines = overviewLines.map((l) => ({ id: l.id, name: l.name, href: l.href, days: l.days, d: runsD(l.runs, 1.1).map((xy) => dOf(xy)).join('') }));
  const heroLabels = ['tangier', 'fes', 'marrakech', 'merzouga', 'oujda'].map((id) => { const [x, y] = P(place(id).ll); return { name: place(id).name, x: r1(x), y: r1(y) }; });
  fs.writeFileSync(root('public', 'maps', 'hero.json'), JSON.stringify({ viewBox: hvb, outline, border, lines: heroLines, labels: heroLabels }));

  // A small outline and the airports, bundled with the planner (its locators and the live map's pin).
  const smallRuns = BASE.mar.flatMap((r) => clipLine([...r.pts, r.pts[0]], R)).filter((xy) => xy.length > 20).map((xy) => simp(xy, 2.6));
  const small = smallRuns.map((xy) => dOf(xy)).join('');
  const airports = Object.fromEntries(['marrakech', 'casablanca', 'tangier', 'fes', 'agadir', 'ouarzazate', 'oujda'].map((id) => { const [x, y] = P(place(id).ll); return [id, [r1(x), r1(y)]]; }));
  let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
  for (const [x, y] of [...smallRuns.flat(), ...Object.values(airports)]) (a0 = Math.min(a0, x)), (a1 = Math.max(a1, x)), (b0 = Math.min(b0, y)), (b1 = Math.max(b1, y));
  const ovb = [r1(a0 - 24), r1(b0 - 24), r1(a1 - a0 + 48), r1(b1 - b0 + 48)];
  const places = Object.fromEntries(Object.keys(EX.coords).map((id) => { const [x, y] = P(place(id).ll); return [id, [r1(x), r1(y)]]; }));
  fs.writeFileSync(root('src', 'generated', 'outline.json'), JSON.stringify({ viewBox: ovb, d: small, airports, places }) + '\n');

  // Each journey's route, sketched small in the outline's frame, drawn over its card's photograph.
  const sketches = Object.fromEntries(overviewLines.map((l) => [l.id, runsD(l.runs, 2.2).map((xy) => dOf(xy.map(([x, y]) => [Math.round(x), Math.round(y)]))).join('')]));
  fs.writeFileSync(root('src', 'generated', 'sketches.json'), JSON.stringify(sketches) + '\n');
}

fs.writeFileSync(root('src', 'generated', 'route-stats.json'), JSON.stringify(stats, null, 1) + '\n');

// The log, for the report and for anyone checking a figure.
{
  const rows = log.map((e) => `| ${e.id} | ${e.day} | ${e.mode} | ${e.via} | ${e.written ?? ''} | ${e.routed ?? ''} | ${e.shown ?? ''} | ${e.note} |`);
  const md = [
    '# Distances, as built',
    '',
    'Generated by `scripts/map/build-maps.mjs` on every `npm run maps`; do not edit by hand.',
    'Road legs are routed by OSRM (OpenStreetMap) through each day\'s own via-points; rail along OSM track (gaps under 200 m bridged).',
    'For the site\'s own tours the written figure is kept where it lies within 10% of the route; otherwise the routed figure replaces it and the time becomes "about" the routed time, rounded to 15 minutes.',
    'For the imported journeys the figures were settled at import (`docs/haute/content-log.md`); a routed difference over 10% is marked CHECK.',
    'Walks are counted in hours, never in road distance.',
    '',
    '| Map | Day | Mode | Via | Written km | Routed km | Shown | Note |',
    '|---|---|---|---|---|---|---|---|',
    ...rows,
    '',
  ].join('\n');
  fs.writeFileSync(root('docs', 'haute', 'distances.md'), md);
}

const sizes = fs.readdirSync(root('public', 'maps')).map((f) => [f, fs.statSync(root('public', 'maps', f)).size]);
const kb = (n) => (n / 1024).toFixed(0) + ' KB';
console.log(`maps ${sizes.length}, largest ${sizes.sort((a, b) => b[1] - a[1]).slice(0, 4).map(([f, n]) => `${f} ${kb(n)}`).join(', ')}; total ${kb(sizes.reduce((a, [, n]) => a + n, 0))}`);
console.log(`legs ${log.length}; replaced ${log.filter((e) => /replaced/.test(e.note)).length}; checks ${log.filter((e) => /CHECK/.test(e.note)).length}; new OSRM routes ${osrmNew}`);
for (const e of log.filter((e) => /replaced|CHECK|no distance/.test(e.note))) console.log(`  ${e.id} d${e.day} ${e.mode}: ${e.note} → ${e.shown}`);
