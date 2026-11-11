// The small world map for "Before you book flights": land from Natural Earth 1:110m
// (world-atlas@2.0.2, sources/land-110m.json; fetched by hand once, see PLAN.md) and the
// great-circle routes from each market to Morocco, as the market facts describe them
// (src/data/plain.ts): New York and Washington non-stop to Casablanca; London non-stop to
// Marrakech; Sydney with one stop in the Gulf (Doha drawn, Dubai, Abu Dhabi or Istanbul flown).
// Writes public/maps/world.json. Run: node scripts/map/build-world.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { geoEqualEarth, geoPath, geoInterpolate } from 'd3-geo';
import { feature } from 'topojson-client';
import simplify from 'simplify-js';

const here = (...p) => path.join(path.dirname(fileURLToPath(import.meta.url)), ...p);
const topo = JSON.parse(fs.readFileSync(here('sources', 'land-110m.json'), 'utf8'));
const land = feature(topo, topo.objects.land);

// Centred east of Greenwich so New York sits on the left and Sydney on the right.
const proj = geoEqualEarth().rotate([-38, 0]);
const W = 1000;
proj.fitWidth(W, { type: 'Sphere' });
// Crop to the inhabited band the routes need: 50°S to 68°N.
const top = proj([0, 68])[1], bottom = proj([0, -50])[1];
const vb = [0, Math.round(top), W, Math.round(bottom - top)];

const r1 = (n) => Math.round(n * 10) / 10;
// geoPath handles the antimeridian cut; then each ring is simplified.
const raw = geoPath(proj)(land);
const d = raw
  .split('M')
  .filter(Boolean)
  .map((seg) => seg.replace(/Z/g, '').split('L').map((p) => p.split(',').map(Number)))
  .map((xy) => {
    const s = simplify(xy.map(([x, y]) => ({ x, y })), 0.6, true);
    return s.length > 3 ? 'M' + s.map((p) => r1(p.x) + ' ' + r1(p.y)).join('L') + 'Z' : '';
  })
  .join('');

const A = {
  jfk: { name: 'New York', ll: [-73.78, 40.64] },
  iad: { name: 'Washington', ll: [-77.46, 38.95] },
  lhr: { name: 'London', ll: [-0.45, 51.47] },
  syd: { name: 'Sydney', ll: [151.18, -33.94] },
  doh: { name: 'Doha', ll: [51.61, 25.27] },
  cmn: { name: 'Casablanca', ll: [-7.59, 33.37] },
  rak: { name: 'Marrakech', ll: [-8.03, 31.61] },
};
const arc = (a, b, n = 72) => {
  const f = geoInterpolate(A[a].ll, A[b].ll);
  const pts = Array.from({ length: n + 1 }, (_, i) => proj(f(i / n)));
  return 'M' + pts.map(([x, y]) => r1(x) + ' ' + r1(y)).join('L');
};
// Washington's label goes below its point, so it never meets New York's.
const BELOW = new Set(['iad']);
const pt = (k) => { const [x, y] = proj(A[k].ll); return { name: A[k].name, x: r1(x), y: r1(y), ...(BELOW.has(k) ? { below: true } : {}) }; };

const routes = {
  us: { from: ['jfk', 'iad'].map(pt), to: pt('cmn'), legs: [arc('jfk', 'cmn'), arc('iad', 'cmn')], via: [] },
  uk: { from: [pt('lhr')], to: pt('rak'), legs: [arc('lhr', 'rak', 32)], via: [] },
  au: { from: [pt('syd')], to: pt('cmn'), legs: [arc('syd', 'doh'), arc('doh', 'cmn')], via: [pt('doh')] },
};
const out = { viewBox: vb, land: d, routes };
fs.writeFileSync(here('..', '..', 'public', 'maps', 'world.json'), JSON.stringify(out));
console.log('world.json', (JSON.stringify(out).length / 1024).toFixed(0) + ' KB', 'viewBox', vb);
