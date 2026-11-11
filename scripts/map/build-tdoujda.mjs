// Prototype route data for TDOUJDA: projected legs by mode, stops, verified distances,
// and an elevation profile for the Tizi n'Tichka day, sampled from terrain tiles at zoom 11.
import fs from 'fs';
import { geoConicConformal } from 'd3-geo';
import { PNG } from 'pngjs';
import simplify from 'simplify-js';
import { GAZ } from './gazetteer.mjs';

const base = JSON.parse(fs.readFileSync('base.json'));
const proj = geoConicConformal().parallels(base.proj.parallels).rotate(base.proj.rotate).scale(base.proj.scale).translate(base.proj.translate);
const P = ([lat, lon]) => proj([lon, lat]);
const r1 = n => Math.round(n * 10) / 10;
const cache = JSON.parse(fs.readFileSync('osrm-cache.json'));
const rail = JSON.parse(fs.readFileSync('rail-legs.json'));
const hav = (a, b) => { const R = 6371, r = Math.PI / 180; const dl = (b[0] - a[0]) * r, dn = (b[1] - a[1]) * r; const x = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };

const decode = (str, prec = 6) => { let i = 0, lat = 0, lon = 0; const f = 10 ** prec, out = []; while (i < str.length) { for (const k of [0, 1]) { let b, s = 0, r = 0; do { b = str.charCodeAt(i++) - 63; r |= (b & 0x1f) << s; s += 5; } while (b >= 0x20); const d = r & 1 ? ~(r >> 1) : r >> 1; if (k === 0) lat += d; else lon += d; } out.push([lat / f, lon / f]); } return out; };
const roadGeom = ids => { const key = ids.map(id => { const [la, lo] = GAZ[id].ll; return lo + ',' + la; }).join(';'); const c = cache[key]; if (!c) throw new Error('no route ' + ids); return { pts: decode(c.geometry), km: c.km, min: c.min }; };
const toPath = (pts, tol = 0.35) => { const s = simplify(pts.map(P).map(([x, y]) => ({ x, y })), tol, true); return 'M' + s.map(p => r1(p.x) + ' ' + r1(p.y)).join('L'); };
const lengthPx = pts => { let L = 0; const q = pts.map(P); for (let i = 1; i < q.length; i++) L += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); return L; };

// Elevation along a polyline, from terrarium tiles at z11 (~65 m per pixel here).
const Z = 11; const tileCache = new Map();
const tileOf = async (x, y) => {
  const k = x + '_' + y; if (tileCache.has(k)) return tileCache.get(k);
  const f = `tiles/11/${k}.png`; fs.mkdirSync('tiles/11', { recursive: true });
  if (!fs.existsSync(f)) { const r = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${x}/${y}.png`); fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); }
  const png = PNG.sync.read(fs.readFileSync(f)); tileCache.set(k, png); return png;
};
const elevAt = async ([lat, lon]) => {
  const n = 2 ** Z, X = (lon + 180) / 360 * n, rr = lat * Math.PI / 180, Y = (1 - Math.log(Math.tan(rr) + 1 / Math.cos(rr)) / Math.PI) / 2 * n;
  const png = await tileOf(Math.floor(X), Math.floor(Y)); const i = Math.floor((X % 1) * 256), j = Math.floor((Y % 1) * 256), q = (j * 256 + i) * 4;
  return png.data[q] * 256 + png.data[q + 1] + png.data[q + 2] / 256 - 32768;
};
const profile = async (pts, stepKm = 1) => {
  const out = []; let acc = 0, next = 0;
  for (let i = 0; i < pts.length; i++) {
    if (i) acc += hav(pts[i - 1], pts[i]);
    if (acc >= next || i === pts.length - 1) { out.push([+acc.toFixed(1), Math.round(await elevAt(pts[i]))]); next += stepKm; }
  }
  return out;
};

// Stops (overnights and named places), in travel order.
const stop = (id, extra = {}) => { const ll = GAZ[id].ll; const [x, y] = P(ll); return { id, name: GAZ[id].name, ll, x: r1(x), y: r1(y), ...extra }; };
const STOPS = [
  stop('oujda', { kind: 'overnight' }),
  stop('ain-beni-mathar', { kind: 'via' }),
  stop('tendrara', { kind: 'via' }),
  stop('bouarfa', { kind: 'overnight' }),
  stop('figuig', { kind: 'visit' }),
  stop('errachidia', { kind: 'via' }),
  stop('merzouga', { kind: 'overnight' }),
  stop('tinghir', { kind: 'overnight' }),
  stop('ouarzazate', { kind: 'via' }),
  stop('ait-ben-haddou', { kind: 'via' }),
  stop('tichka', { kind: 'pass', alt: 2260 }),
  stop('marrakech', { kind: 'overnight' }),
];

// Legs by day. Distances: road legs from OSRM where the source was more than 10% off or blank;
// rail from OSM track geometry. Times: the source's where its distance held.
const railOB = rail['oujda>bouarfa'];
const d3 = roadGeom(['bouarfa', 'figuig', 'bouarfa']);
const d4 = roadGeom(['bouarfa', 'errachidia', 'erfoud', 'merzouga']);
const d5 = roadGeom(['merzouga', 'erfoud', 'tinejdad', 'tinghir']);
const d6 = roadGeom(['tinghir', 'boumalne-dades', 'ouarzazate', 'ait-ben-haddou', 'tichka', 'marrakech']);
// Figuig: a two-hour walk through the palm groves between the ksour (drawn as a short loop).
const fg = GAZ.figuig.ll; const footLoop = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => { const a = k / 8 * 2 * Math.PI; return [fg[0] + 0.012 * Math.sin(a), fg[1] + 0.016 * Math.cos(a) - 0.016]; });
const half = Math.floor(d3.pts.length / 2);

const legs = [
  { day: 2, mode: 'rail', from: 'Oujda', to: 'Bouarfa', km: railOB.km, sourceKm: 270, time: '10–12 h', note: 'The desert line, measured along the track: 305 km (source said 270).', d: toPath(railOB.path), len: r1(lengthPx(railOB.path)) },
  { day: 3, mode: 'road', from: 'Bouarfa', to: 'Figuig', km: Math.round(d3.km / 2), sourceKm: null, time: '1 h 45', note: 'Blank in source; routed.', d: toPath(d3.pts.slice(0, half + 1)), len: r1(lengthPx(d3.pts.slice(0, half + 1))) },
  { day: 3, mode: 'foot', from: 'Figuig', to: 'Figuig', km: 6, sourceKm: null, time: '2 h on foot', walk: true, note: 'Walking hours from source (2 h); distance estimated.', d: toPath(footLoop, 0.05), len: r1(lengthPx(footLoop)) },
  { day: 3, mode: 'road', from: 'Figuig', to: 'Bouarfa', km: Math.round(d3.km / 2), sourceKm: null, time: '1 h 45', note: '', d: toPath(d3.pts.slice(half)), len: r1(lengthPx(d3.pts.slice(half))) },
  { day: 4, mode: 'road', from: 'Bouarfa', to: 'Merzouga', km: 360, routedKm: Math.round(d4.km), sourceKm: 360, time: '4 h 30', note: 'Routed 391 km (+9%): within tolerance, source kept.', d: toPath(d4.pts), len: r1(lengthPx(d4.pts)) },
  { day: 5, mode: 'road', from: 'Merzouga', to: 'Tinghir', km: 202, routedKm: Math.round(d5.km), sourceKm: 202, time: '2 h 55', note: 'Routed 195 km: source kept.', d: toPath(d5.pts), len: r1(lengthPx(d5.pts)) },
  { day: 6, mode: 'road', from: 'Tinghir', to: 'Marrakech', km: 364, routedKm: Math.round(d6.km), sourceKm: 364, time: '6 h', note: 'Routed 371 km: source kept.', d: toPath(d6.pts), len: r1(lengthPx(d6.pts)), profile: await profile(d6.pts, 1.5) },
];

// Frame for this journey: its own extent plus a margin, in map units.
const xs = [], ys = [];
for (const s of STOPS) { xs.push(s.x); ys.push(s.y); }
const pad = 34; const vb = [Math.min(...xs) - pad * 2.6, Math.min(...ys) - pad * 1.6, 0, 0];
vb[2] = Math.max(...xs) + pad - vb[0]; vb[3] = Math.max(...ys) + pad * 1.4 - vb[1];

fs.writeFileSync('tdoujda.json', JSON.stringify({ stops: STOPS, legs, viewBox: vb.map(r1) }));
const pr = legs.find(l => l.profile).profile; const max = pr.reduce((m, p) => p[1] > m[1] ? p : m);
console.log('legs', legs.map(l => `${l.day}:${l.mode}:${l.km}km len${l.len}`).join(' | '));
console.log('profile points', pr.length, 'max', max, 'viewBox', vb.map(r1));
