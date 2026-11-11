"use client";

import { useEffect, useRef, useState } from "react";
import { MARKETS, type MarketId } from "@/data/plain";
import { useInView } from "@/components/lime/mapkit";

type Pt = { name: string; x: number; y: number; below?: boolean };
type World = { viewBox: [number, number, number, number]; land: string; routes: Record<MarketId, { from: Pt[]; to: Pt; legs: string[]; via: Pt[] }> };

/** The flight, in words that match the facts below the map (src/data/plain.ts). */
const FLIGHT: Record<MarketId, string> = {
  us: "New York and Washington to Casablanca: non-stop, about 7 to 8 hours",
  uk: "London to Marrakech: non-stop, about 3.5 hours",
  au: "Sydney to Casablanca: one stop in the Gulf or Istanbul, about 22 to 26 hours",
};

/**
 * The way here, drawn: a small world map on which the flight from the
 * reader's country draws itself along the great circle, a gold point flying
 * it, whenever a tab is chosen. Loaded only as it nears the screen.
 */
function FlightMap({ market }: { market: MarketId }) {
  const [ref, near] = useInView<HTMLDivElement>("400px");
  const [w, setW] = useState<World | null>(null);
  const plane = useRef<SVGAnimateMotionElement | null>(null);
  useEffect(() => {
    if (!near || w) return;
    fetch("/maps/world.json")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setW)
      .catch(() => {});
  }, [near, w]);
  // SMIL begins on the document clock; start the flight explicitly each time the route is drawn.
  useEffect(() => {
    if (!w || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => plane.current?.beginElement(), 60);
    return () => window.clearTimeout(t);
  }, [w, market]);
  const r = w?.routes[market];
  const legDur = 2.6;
  return (
    <figure ref={ref} className="fly" aria-label={FLIGHT[market]}>
      <div className="fly__frame" style={{ aspectRatio: w ? `${w.viewBox[2]} / ${w.viewBox[3]}` : "1000 / 393" }}>
        {w && r && (
          <svg viewBox={w.viewBox.join(" ")} aria-hidden="true" key={market}>
            <path d={w.land} className="fly__land" />
            {r.legs.map((d, i) => (
              <path key={i} id={`fly-${market}-${i}`} d={d} pathLength={1} className="fly__arc" style={{ animationDelay: `${(r.via.length ? i : 0) * legDur * 0.92}s` }} />
            ))}
            {[...r.from, ...r.via].map((p) => (
              <g key={p.name} className="fly__pt">
                <circle cx={p.x} cy={p.y} r={3.2} />
                <text x={p.x} y={p.below ? p.y + 17 : p.y - 9} textAnchor="middle">
                  {p.name}
                </text>
              </g>
            ))}
            <g className="fly__to">
              <circle cx={r.to.x} cy={r.to.y} r={11} className="fly__ring" />
              <circle cx={r.to.x} cy={r.to.y} r={4.5} />
              <text x={r.to.x + 8} y={r.to.y + 18}>
                {r.to.name}
              </text>
            </g>
            {/* The point flies one route: all its legs in turn where there is a stop, the first where there are two non-stops. */}
            <path id={`fly-${market}-plane`} d={r.via.length ? r.legs.join("") : r.legs[0]} fill="none" stroke="none" />
            <circle r={4} className="fly__plane">
              <animateMotion ref={plane} begin="indefinite" dur={`${r.via.length ? legDur * 0.92 * r.legs.length : legDur}s`} fill="freeze" calcMode="spline" keySplines="0.45 0 0.15 1" keyTimes="0;1" keyPoints="0;1">
                <mpath href={`#fly-${market}-plane`} />
              </animateMotion>
            </circle>
          </svg>
        )}
      </div>
      <figcaption className="fly__cap">{FLIGHT[market]}</figcaption>
    </figure>
  );
}

/**
 * The practical answers for each of the three places our travellers come
 * from. All three panels are in the HTML (complete without JavaScript and for
 * search engines); which one opens first is guessed from the reader's own
 * time zone after mount. Arrow keys move between tabs (WAI-ARIA tabs pattern).
 */
export default function MarketTabs() {
  const [on, setOn] = useState<MarketId>("us");
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      if (/Australia|Pacific\/(Auckland|Norfolk)/.test(tz)) setOn("au");
      else if (/Europe\/(London|Dublin|Belfast)/.test(tz)) setOn("uk");
    } catch {
      /* the default stands */
    }
  }, []);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = MARKETS.length;
    const to = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    setOn(MARKETS[to].id);
    tabs.current[to]?.focus();
  };

  return (
    <div className="mkt">
      <div className="mkt__tabs" role="tablist" aria-label="Where you are travelling from">
        {MARKETS.map((m, i) => (
          <button
            key={m.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            role="tab"
            type="button"
            id={`mkt-tab-${m.id}`}
            aria-selected={on === m.id}
            aria-controls={`mkt-panel-${m.id}`}
            tabIndex={on === m.id ? 0 : -1}
            className="mkt__tab"
            onClick={() => setOn(m.id)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {m.label}
          </button>
        ))}
      </div>
      <FlightMap market={on} />
      {MARKETS.map((m) => (
        <div
          key={m.id}
          role="tabpanel"
          id={`mkt-panel-${m.id}`}
          aria-labelledby={`mkt-tab-${m.id}`}
          hidden={on !== m.id}
          tabIndex={0}
        >
          <dl className="mkt__facts">
            {m.facts.map((f) => (
              <div key={f.k}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
          <p className="mkt__advice">
            Entry rules change. Before you book, check{" "}
            <a href={m.advisory.href} target="_blank" rel="noopener noreferrer">
              {m.advisory.label}
            </a>
            .
          </p>
        </div>
      ))}
    </div>
  );
}
