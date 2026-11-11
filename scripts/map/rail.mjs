// Rail legs measured along OpenStreetMap track geometry (shortest path through the network).
import fs from 'fs';
import { RAIL } from './legs.mjs';

const STATIONS = {
  casablanca: [33.5896, -7.5913], // Casa-Voyageurs
  rabat: [34.0158, -6.8355], // Rabat-Ville
  fes: [34.0465, -4.9995],
  tangier: [35.7735, -5.7895], // Tanger-Ville
  oujda: [34.6795, -1.9128],
  bouarfa: [32.54, -1.96],
};
const d = (a, b) => { const R = 6371, r = Math.PI / 180; const dl = (b[0] - a[0]) * r, dn = (b[1] - a[1]) * r; const x = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };

const rl = JSON.parse(fs.readFileSync('raw/rail.json'));
const pos = new Map(), adj = new Map();
for (const w of rl.elements) {
  if (!w.nodes || !w.geometry) continue;
  for (let i = 0; i < w.nodes.length; i++) {
    pos.set(w.nodes[i], [w.geometry[i].lat, w.geometry[i].lon]);
    if (i) {
      const a = w.nodes[i - 1], b = w.nodes[i], len = d(pos.get(a), pos.get(b));
      if (!adj.has(a)) adj.set(a, []); if (!adj.has(b)) adj.set(b, []);
      adj.get(a).push([b, len]); adj.get(b).push([a, len]);
    }
  }
}
const nearest = ll => { let best = null, bd = 1e9; for (const [id, p] of pos) { const x = d(ll, p); if (x < bd) { bd = x; best = id; } } return [best, bd]; };
const dijkstra = (s, t) => {
  const dist = new Map([[s, 0]]), prev = new Map(), done = new Set();
  const q = [[0, s]];
  while (q.length) {
    q.sort((a, b) => a[0] - b[0]); const [du, u] = q.shift();
    if (done.has(u)) continue; done.add(u); if (u === t) break;
    for (const [v, w] of adj.get(u) || []) { const nd = du + w; if (nd < (dist.get(v) ?? 1e9)) { dist.set(v, nd); prev.set(v, u); q.push([nd, v]); } }
  }
  const path = []; let u = t; while (u !== undefined) { path.push(pos.get(u)); u = prev.get(u); }
  return { km: dist.get(t), path: path.reverse() };
};
const src = JSON.parse(fs.readFileSync('C:/moroccanmirage2/docs/source/supratravel-tours.json')).tours;
const out = {};
for (const [ref, day, a, b] of RAIL) {
  const key = a + '>' + b;
  if (!out[key]) {
    const [na, da] = nearest(STATIONS[a]), [nb, db] = nearest(STATIONS[b]);
    const r = dijkstra(na, nb);
    // thin the path for the map
    const thin = r.path.filter((p, i, arr) => i === 0 || i === arr.length - 1 || i % 4 === 0);
    out[key] = { km: Math.round(r.km), snap: [da.toFixed(2), db.toFixed(2)], path: thin };
  }
  const it = src.find(t => t.source_ref === ref).itinerary.find(x => x.day === day);
  const km = +((it.drive.match(/\(([\d.,]+)\s*Km\)/i) || [])[1] || NaN);
  const diff = Math.round((out[key].km - km) / km * 100);
  console.log((Math.abs(diff) > 10 ? 'OFF>10%' : 'ok').padEnd(8), (ref + ' D' + day).padEnd(16), a, '→', b, '| source', km, 'km', it.drive, '| track', out[key].km, 'km', (diff > 0 ? '+' : '') + diff + '%', '| snapped', out[key].snap.join('/'), 'km');
}
fs.writeFileSync('rail-legs.json', JSON.stringify(out));
