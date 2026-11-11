// Audit: every rail leg in the supplier file, measured along OpenStreetMap track
// (railgraph.mjs, gaps under 200 m bridged) and compared with the source figure.
// Writes cache/rail-legs.json. The map build (build-maps.mjs) routes rail itself.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RAIL } from './legs.mjs';
import { railRoute } from './railgraph.mjs';

const here = (...p) => path.join(path.dirname(fileURLToPath(import.meta.url)), ...p);
const src = JSON.parse(fs.readFileSync(here('..', '..', 'docs', 'source', 'supratravel-tours.json'))).tours;
const out = {};
for (const [ref, day, a, b] of RAIL) {
  const key = a + '>' + b;
  if (!out[key]) {
    const r = railRoute(a, b);
    out[key] = { km: Math.round(r.km), snap: r.snapKm.map((x) => x.toFixed(2)), path: r.path.filter((p, i, arr) => i === 0 || i === arr.length - 1 || i % 4 === 0) };
  }
  const it = src.find((t) => t.source_ref === ref).itinerary.find((x) => x.day === day);
  const km = +((it.drive.match(/\(([\d.,]+)\s*Km\)/i) || [])[1] || NaN);
  const diff = Math.round(((out[key].km - km) / km) * 100);
  console.log((Math.abs(diff) > 10 ? 'OFF>10%' : 'ok').padEnd(8), (ref + ' D' + day).padEnd(16), a, '→', b, '| source', km, 'km |', 'track', out[key].km, 'km', (diff > 0 ? '+' : '') + diff + '%');
}
fs.writeFileSync(here('cache', 'rail-legs.json'), JSON.stringify(out));
