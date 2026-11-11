// Rail legs measured along OpenStreetMap track geometry (railway=rail, no service tracks):
// the shortest path through the network between two stations.
//
// OSM draws some lines as separate ways that stop just short of each other (the old
// Tangier–Sidi Kacem line is cut near Sidi Kacem). Left alone, the shortest path
// detours round the gap: Tangier–Fes came out at 372 km instead of about 305. So
// every dead end is first joined to the nearest track within BRIDGE_KM.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const BRIDGE_KM = 0.2;

export const STATIONS = {
  casablanca: [33.5896, -7.5913], // Casa-Voyageurs
  rabat: [34.0158, -6.8355], // Rabat-Ville
  fes: [34.0465, -4.9995],
  meknes: [33.8995, -5.5349],
  tangier: [35.7735, -5.7895], // Tanger-Ville
  oujda: [34.6795, -1.9128],
  bouarfa: [32.54, -1.96],
  marrakech: [31.6306, -8.0156],
};

export const hav = (a, b) => {
  const R = 6371, r = Math.PI / 180;
  const dl = (b[0] - a[0]) * r, dn = (b[1] - a[1]) * r;
  const x = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dn / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
};

let G = null;
function graph() {
  if (G) return G;
  const rl = JSON.parse(fs.readFileSync(path.join(HERE, 'sources', 'rail.json'), 'utf8'));
  const pos = new Map(), adj = new Map();
  const link = (a, b, w) => {
    if (!adj.has(a)) adj.set(a, []);
    if (!adj.has(b)) adj.set(b, []);
    adj.get(a).push([b, w]);
    adj.get(b).push([a, w]);
  };
  for (const w of rl.elements) {
    if (!w.nodes || !w.geometry) continue;
    for (let i = 0; i < w.nodes.length; i++) {
      pos.set(w.nodes[i], [w.geometry[i].lat, w.geometry[i].lon]);
      if (i) link(w.nodes[i - 1], w.nodes[i], hav(pos.get(w.nodes[i - 1]), pos.get(w.nodes[i])));
    }
  }
  // Bridge the gaps: a dead end joins the nearest node it is not already joined to.
  const CELL = 0.004, cell = ([la, lo]) => `${Math.floor(la / CELL)},${Math.floor(lo / CELL)}`;
  const grid = new Map();
  for (const [id, p] of pos) {
    const k = cell(p);
    if (!grid.has(k)) grid.set(k, []);
    grid.get(k).push(id);
  }
  let bridged = 0;
  for (const [u, edges] of adj) {
    if (edges.length !== 1) continue;
    const p = pos.get(u), [ci, cj] = cell(p).split(',').map(Number);
    let best = null, bd = BRIDGE_KM;
    for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
      for (const v of grid.get(`${ci + di},${cj + dj}`) ?? []) {
        if (v === u || v === edges[0][0]) continue;
        const d = hav(p, pos.get(v));
        if (d < bd) (bd = d), (best = v);
      }
    }
    if (best !== null && !adj.get(u).some(([x]) => x === best)) link(u, best, bd), bridged++;
  }
  G = { pos, adj, bridged };
  return G;
}

const nearest = (ll) => {
  const { pos } = graph();
  let best = null, bd = Infinity;
  for (const [id, p] of pos) {
    const d = hav(ll, p);
    if (d < bd) (bd = d), (best = id);
  }
  return [best, bd];
};

/** Shortest path along the track; `path` is [lat, lon][] in travel order. */
export function railRoute(from, to) {
  const { pos, adj } = graph();
  if (!STATIONS[from] || !STATIONS[to]) throw new Error(`No station for ${from} or ${to}: add it to STATIONS in railgraph.mjs`);
  const [s, sd] = nearest(STATIONS[from]), [t, td] = nearest(STATIONS[to]);
  // Dijkstra with a binary heap.
  const dist = new Map([[s, 0]]), prev = new Map(), done = new Set();
  const h = [[0, s]];
  const push = (x) => { h.push(x); let i = h.length - 1; while (i) { const p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } };
  const pop = () => { const top = h[0], last = h.pop(); if (h.length) { h[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < h.length && h[l][0] < h[m][0]) m = l; if (r < h.length && h[r][0] < h[m][0]) m = r; if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; i = m; } } return top; };
  while (h.length) {
    const [du, u] = pop();
    if (done.has(u)) continue;
    done.add(u);
    if (u === t) break;
    for (const [v, w] of adj.get(u) ?? []) {
      const nd = du + w;
      if (nd < (dist.get(v) ?? Infinity)) (dist.set(v, nd), prev.set(v, u), push([nd, v]));
    }
  }
  if (!dist.has(t)) throw new Error(`No rail path ${from} → ${to}`);
  const out = [];
  for (let u = t; u !== undefined; u = prev.get(u)) out.push(pos.get(u));
  return { km: dist.get(t), path: out.reverse(), snapKm: [sd, td] };
}

export const bridgedCount = () => graph().bridged;
