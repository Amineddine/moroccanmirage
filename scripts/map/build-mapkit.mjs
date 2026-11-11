// Crops the engraved base to a frame and packages route data for the hero and the prototype.
import fs from 'fs';
import { geoConicConformal } from 'd3-geo';
import simplify from 'simplify-js';
import { GAZ } from './gazetteer.mjs';

const base = JSON.parse(fs.readFileSync('base.json'));
const proj = geoConicConformal().parallels(base.proj.parallels).rotate(base.proj.rotate).scale(base.proj.scale).translate(base.proj.translate);
const P = ([lat, lon]) => proj([lon, lat]);
const r1 = n => Math.round(n * 10) / 10;
const cache = JSON.parse(fs.readFileSync('osrm-cache.json'));
const decode = (str, prec = 6) => { let i = 0, lat = 0, lon = 0; const f = 10 ** prec, out = []; while (i < str.length) { for (const k of [0, 1]) { let b, s = 0, r = 0; do { b = str.charCodeAt(i++) - 63; r |= (b & 0x1f) << s; s += 5; } while (b >= 0x20); const d = r & 1 ? ~(r >> 1) : r >> 1; if (k === 0) lat += d; else lon += d; } out.push([lat / f, lon / f]); } return out; };
const key = ids => ids.map(id => { const [la, lo] = GAZ[id].ll; return lo + ',' + la; }).join(';');

// Keep only subpaths whose bounding box meets the frame.
const crop = (d, [x, y, w, h], m = 6) => {
  if (!d) return '';
  return d.split('M').filter(Boolean).filter(seg => {
    const n = seg.match(/-?\d+(\.\d+)?/g).map(Number);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < n.length; i += 2) { x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]); y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]); }
    return x1 > x - m && x0 < x + w + m && y1 > y - m && y0 < y + h + m;
  }).map(s => 'M' + s).join('');
};
const layers = vb => ({
  mar: crop(base.land.MAR, vb, 400), others: crop((base.land.DZA || '') + (base.land.ESP || '') + (base.land.PRT || ''), vb, 400),
  border: crop(base.border, vb), rivers: crop(base.rivers, vb),
  relief: Object.fromEntries(Object.entries(base.relief).map(([k, d]) => [k, crop(d, vb)]).filter(([, d]) => d)),
});
const lengthPx = q => { let L = 0; for (let i = 1; i < q.length; i++) L += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); return L; };
const path = (pts, tol = 0.3) => { const q = simplify(pts.map(P).map(([x, y]) => ({ x, y })), tol, true); return { d: 'M' + q.map(p => r1(p.x) + ' ' + r1(p.y)).join('L'), len: r1(lengthPx(q.map(p => [p.x, p.y]))) }; };
const pt = id => { const [x, y] = P(GAZ[id].ll); return { id, name: GAZ[id].name, x: r1(x), y: r1(y) }; };

// Hero III: Marrakech to Merzouga over the Tizi n'Tichka (MERZOUGAEN04JOURS days 1 and 2).
const a = cache[key(['marrakech', 'tichka', 'ouarzazate', 'skoura', 'kelaat-mgouna', 'tinghir'])];
const b = cache[key(['tinghir', 'tinejdad', 'erfoud', 'rissani', 'merzouga'])];
const heroPts = [...decode(a.geometry), ...decode(b.geometry)];
const heroStops = ['marrakech', 'tichka', 'ouarzazate', 'tinghir', 'merzouga'].map(pt);
const xs = heroStops.map(s => s.x), ys = heroStops.map(s => s.y);
const hvb = [Math.min(...xs) - 40, Math.min(...ys) - 70, 0, 0]; hvb[2] = Math.max(...xs) + 40 - hvb[0]; hvb[3] = Math.max(...ys) + 60 - hvb[1];
fs.writeFileSync('hero3-map.json', JSON.stringify({ viewBox: hvb.map(r1), layers: layers(hvb), route: path(heroPts), km: Math.round(a.km + b.km), stops: heroStops }));

// Prototype: TDOUJDA.
const td = JSON.parse(fs.readFileSync('tdoujda.json'));
fs.writeFileSync('proto-map.json', JSON.stringify({ ...td, layers: layers(td.viewBox) }));
const sz = f => (fs.statSync(f).size / 1024).toFixed(0) + 'KB';
console.log('hero3', sz('hero3-map.json'), 'km', Math.round(a.km + b.km), 'vb', hvb.map(r1), '| proto', sz('proto-map.json'));
