import { MAP_H, MAP_W, project, xy } from "@/data/geo";
import { PLACES_BY_ID } from "@/data/places";

/**
 * The route map — the site's signature.
 *
 * Only places and the roads between them: no coastline, no border. Morocco is
 * drawn by where the itineraries actually go. Lines are smoothed through their
 * stops so they read as roads rather than as a chart, over a faint one-degree
 * graticule — a surveyor's sheet, not a tourist map.
 *
 * Server-rendered SVG. Names sit in an HTML layer over it, positioned in percent,
 * so they stay legible at phone size instead of shrinking with the drawing.
 *
 * Drawing is driven by CSS: every line has pathLength=1, so `--draw` (0…1) on the
 * figure, or the reveal class, sets how much of it is inked.
 */

export type MapLine = {
  id: string;
  stops: string[];
  /** stroke width in map units (map is 1000 wide) */
  weight?: number;
  tone?: "ink" | "hot" | "ghost" | "light";
};

export const SHORT: Record<string, string> = {
  "erg-chebbi": "Erg Chebbi",
  "ait-ben-haddou": "Aït Ben Haddou",
  tichka: "Tizi n’Tichka",
  skoura: "Skoura",
  volubilis: "Volubilis",
  "azrou-cedars": "Azrou",
  ourika: "Ourika",
  ouzoud: "Ouzoud",
  ziz: "Ziz",
  dades: "Dades",
  todra: "Todra",
};

/** Where each name sits relative to its point, so the crowded south stays readable. */
const LABEL: Record<string, "r" | "l" | "rb" | "lb" | "lt" | "rt"> = {
  marrakech: "lt",
  agafay: "lb",
  imlil: "lb",
  ourika: "rb",
  tichka: "rt",
  "ait-ben-haddou": "lt",
  ouarzazate: "lb",
  skoura: "rb",
  dades: "lt",
  todra: "rt",
  "erg-chebbi": "l",
  ziz: "r",
  fes: "r",
  volubilis: "lt",
  "azrou-cedars": "rb",
  rabat: "l",
  casablanca: "l",
  essaouira: "r",
  chefchaouen: "r",
  tangier: "r",
  ouzoud: "r",
};

export const labelFor = (id: string) => SHORT[id] ?? PLACES_BY_ID[id]?.name ?? id;

type Pt = [number, number];

/** The cubic segments of a Catmull-Rom curve through the points. */
function segments(ids: string[]): { p1: Pt; c1: Pt; c2: Pt; p2: Pt }[] {
  const pts = ids.map(xy).filter((p): p is Pt => !!p);
  const out: { p1: Pt; c1: Pt; c2: Pt; p2: Pt }[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const t = 0.18;
    const c1: Pt = [+(p1[0] + (p2[0] - p0[0]) * t).toFixed(1), +(p1[1] + (p2[1] - p0[1]) * t).toFixed(1)];
    const c2: Pt = [+(p2[0] - (p3[0] - p1[0]) * t).toFixed(1), +(p2[1] - (p3[1] - p1[1]) * t).toFixed(1)];
    out.push({ p1, c1, c2, p2 });
  }
  return out;
}

/** Catmull-Rom through the points, as cubic Béziers. Straight when only two. */
export function smoothPath(ids: string[]): string {
  const segs = segments(ids);
  if (!segs.length) return "";
  let d = `M${segs[0].p1[0]},${segs[0].p1[1]}`;
  for (const s of segs) d += ` C${s.c1[0]},${s.c1[1]} ${s.c2[0]},${s.c2[1]} ${s.p2[0]},${s.p2[1]}`;
  return d;
}

function bezierLength(s: { p1: Pt; c1: Pt; c2: Pt; p2: Pt }): number {
  let len = 0;
  let prev = s.p1;
  for (let i = 1; i <= 24; i++) {
    const t = i / 24, u = 1 - t;
    const x = u * u * u * s.p1[0] + 3 * u * u * t * s.c1[0] + 3 * u * t * t * s.c2[0] + t * t * t * s.p2[0];
    const y = u * u * u * s.p1[1] + 3 * u * u * t * s.c1[1] + 3 * u * t * t * s.c2[1] + t * t * t * s.p2[1];
    len += Math.hypot(x - prev[0], y - prev[1]);
    prev = [x, y];
  }
  return len;
}

/**
 * Share of the drawn curve reached at each stop — maps "day 4" to "this much
 * inked". Measured along the smoothed curve itself (not the straight legs), so
 * with pathLength=1 the tip of a half-drawn line lands exactly on its node.
 */
export function stopFractions(ids: string[]): number[] {
  const lens = segments(ids).map(bezierLength);
  const total = lens.reduce((a, b) => a + b, 0) || 1;
  let acc = 0;
  return [0, ...lens.map((l) => (acc += l) / total)].map((f) => Math.round(f * 10000) / 10000);
}

function Graticule() {
  const lines: string[] = [];
  for (let lat = 31; lat <= 36; lat++) {
    const [x0, y] = project([lat, -10.3]);
    const [x1] = project([lat, -3.5]);
    lines.push(`M${x0},${y}H${x1}`);
  }
  for (let lng = -10; lng <= -4; lng++) {
    const [x, y0] = project([36.2, lng]);
    const [, y1] = project([30.55, lng]);
    lines.push(`M${x},${y0}V${y1}`);
  }
  return <path className="rmap__grat" d={lines.join("")} />;
}

export default function RouteMap({
  lines,
  nodes,
  labels = "nodes",
  focus,
  draw = "reveal",
  className = "",
  label,
  graticule = true,
  degrees = false,
  id,
}: {
  lines: MapLine[];
  /** Places to mark. Defaults to every stop on every line. */
  nodes?: string[];
  labels?: "nodes" | "none" | string[];
  focus?: string | string[];
  draw?: "reveal" | "scroll" | "static";
  className?: string;
  /** Accessible description of what the map shows. */
  label: string;
  graticule?: boolean;
  id?: string;
  /** Print the degree values along the frame. */
  degrees?: boolean;
}) {
  const nodeIds = nodes ?? [...new Set(lines.flatMap((l) => l.stops))];
  const labelIds = labels === "none" ? [] : labels === "nodes" ? nodeIds : labels;
  const focused = new Set(Array.isArray(focus) ? focus : focus ? [focus] : []);

  return (
    <figure className={`rmap rmap--${draw} ${className}`} data-draw={draw} id={id}>
      <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} role="img" aria-label={label} preserveAspectRatio="xMidYMid meet">
        {graticule && <Graticule />}
        {lines.map((l, i) => {
          const d = smoothPath(l.stops);
          if (!d) return null;
          return (
            <path
              key={l.id}
              className={`rmap__line rmap__line--${l.tone ?? "ink"}`}
              d={d}
              pathLength={1}
              style={{ ["--w" as string]: l.weight ?? 2.4, ["--i" as string]: i }}
              data-line={l.id}
            />
          );
        })}
        {nodeIds.map((id) => {
          const p = xy(id);
          if (!p) return null;
          return (
            <circle
              key={id}
              className={`rmap__node${focused.has(id) ? " is-focus" : ""}`}
              cx={p[0]}
              cy={p[1]}
              r={focused.has(id) ? 9 : 5.5}
              data-stop={id}
              data-region={PLACES_BY_ID[id]?.region}
            />
          );
        })}
      </svg>
      {labelIds.length > 0 && (
        <div className="rmap__labels" aria-hidden="true">
          {labelIds.map((id) => {
            const p = xy(id);
            if (!p) return null;
            return (
              <span
                key={id}
                className={`rmap__label rmap__label--${LABEL[id] ?? "r"}${focused.has(id) ? " is-focus" : ""}`}
                data-region={PLACES_BY_ID[id]?.region}
                style={{ left: `${(p[0] / MAP_W) * 100}%`, top: `${(p[1] / MAP_H) * 100}%` }}
                data-stop={id}
              >
                {labelFor(id)}
              </span>
            );
          })}
        </div>
      )}
      {degrees && (
        <div className="rmap__deg" aria-hidden="true">
          <span style={{ top: `${(project([35, -10])[1] / MAP_H) * 100}%` }}>35°N</span>
          <span style={{ top: `${(project([32, -10])[1] / MAP_H) * 100}%` }}>32°N</span>
          <span className="is-x" style={{ left: `${(project([31, -8])[0] / MAP_W) * 100}%` }}>8°W</span>
          <span className="is-x" style={{ left: `${(project([31, -5])[0] / MAP_W) * 100}%` }}>5°W</span>
        </div>
      )}
    </figure>
  );
}
