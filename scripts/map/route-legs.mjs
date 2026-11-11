// Route every road leg with OSRM (OpenStreetMap data) and compare with the source figure.
import fs from 'fs';
import { GAZ } from './gazetteer.mjs';
import { ROAD } from './legs.mjs';

import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = (...p) => path.join(path.dirname(fileURLToPath(import.meta.url)), ...p);
const src = JSON.parse(fs.readFileSync(here('..', '..', 'docs', 'source', 'supratravel-tours.json'))).tours;
const byRef = Object.fromEntries(src.map(t => [t.source_ref, t]));
const parseDrive = s => {
  const km = (s.match(/\(([\d.,]+)\s*Km\)/i) || [])[1];
  const h = (s.match(/(\d+)\s*h/) || [])[1];
  const m = (s.match(/(\d+)\s*min/) || [])[1];
  return { km: km ? +km.replace(/[.,]/g, '') : null, min: h || m ? (+(h || 0)) * 60 + (+(m || 0)) : null };
};
const CACHE = here('cache', 'osrm-cache.json');
const cache = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE)) : {};
const out = [];
for (const [ref, day, via, note] of ROAD) {
  const t = byRef[ref];
  const it = t.itinerary.find(d => d.day === day);
  const s = parseDrive(it ? it.drive : '');
  const coords = via.map(id => { if (!GAZ[id]) throw new Error('missing ' + id); const [lat, lon] = GAZ[id].ll; return lon + ',' + lat; }).join(';');
  if (!cache[coords]) {
    const r = await (await fetch(`https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=polyline6`, { headers: { 'User-Agent': 'moroccanmirage-map-build/1.0' } })).json();
    if (r.code !== 'Ok') { console.log('FAIL', ref, day, r.code); continue; }
    cache[coords] = { km: r.routes[0].distance / 1000, min: r.routes[0].duration / 60, geometry: r.routes[0].geometry, legs: r.routes[0].legs.map(l => ({ km: l.distance / 1000, min: l.duration / 60 })) };
    fs.writeFileSync(CACHE, JSON.stringify(cache));
    await new Promise(r => setTimeout(r, 1100));
  }
  const o = cache[coords];
  const diff = s.km ? (o.km - s.km) / s.km : null;
  out.push({ ref, day, route: it ? it.route : '', via, note: note || '', srcKm: s.km, srcMin: s.min, srcDrive: it ? it.drive : '', osrmKm: Math.round(o.km), osrmMin: Math.round(o.min), diffPct: diff === null ? null : Math.round(diff * 100) });
}
fs.writeFileSync(here('cache', 'road-check.json'), JSON.stringify(out, null, 1));
const fmt = m => m == null ? '—' : `${Math.floor(m / 60)} h ${String(Math.round(m % 60)).padStart(2, '0')}`;
for (const r of out) {
  const flag = r.srcKm == null ? 'FILL' : Math.abs(r.diffPct) > 10 ? 'OFF>10%' : 'ok';
  console.log([flag.padEnd(7), (r.ref + ' D' + r.day).padEnd(30), String(r.srcKm ?? '—').padStart(4), '→', String(r.osrmKm).padStart(4), 'km', (r.diffPct == null ? '' : (r.diffPct > 0 ? '+' : '') + r.diffPct + '%').padStart(5), '|', fmt(r.srcMin), '→', fmt(r.osrmMin), '|', r.note].join(' '));
}
