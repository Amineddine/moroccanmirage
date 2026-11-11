"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BaseMap, fmtAlt, fmtDist, KM_TO_MI, M_TO_FT, useInView, useStrokeScale, useUnits, type BaseLayers } from "@/components/lime/mapkit";
import { LegKey } from "@/components/lime/Legs";

type MLeg = { day: number; mode: string; d: string; len: number; km?: number; walk?: boolean };
type MStop = {
  id: string; name: string; x: number; y: number; kind: "overnight" | "via" | "pass" | "visit";
  days: number[]; label: [number, number]; note?: string; nights?: number; meals?: string; lodging?: string;
  photo?: { src: string; alt: string; cap: string; w: number; h: number };
};
type MData = {
  viewBox: [number, number, number, number]; layers: BaseLayers; legs: MLeg[]; stops: MStop[];
  stopOfDay: Record<string, string>;
  profile?: { day: number; points: [number, number][]; marks: [string, number, number?][] };
};

/**
 * The journey map. It loads when it nears the screen, then follows the reader:
 * as each day crosses the middle of the screen, that day's legs are drawn in
 * order, like a fine nib, and the distance so far counts with the ink. Each
 * place is a button that opens its day, nights, meals, lodging and one
 * photograph. Units are remembered across the site.
 */
export default function JourneyMap({ id, chapter }: { id: string; chapter: string }) {
  const [data, setData] = useState<MData | null>(null);
  const [failed, setFailed] = useState(false);
  const [ref, near] = useInView<HTMLDivElement>("800px");
  const [units, setUnits] = useUnits();
  const [day, setDay] = useState(0);
  const [open, setOpen] = useState<MStop | null>(null);
  const [shown, setShown] = useState(0);
  const svg = useRef<SVGSVGElement>(null);
  const lastBtn = useRef<HTMLButtonElement | null>(null);
  const reduce = useRef(false);
  useStrokeScale(svg, data?.viewBox);

  useEffect(() => {
    reduce.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  useEffect(() => {
    if (!near || data) return;
    fetch(`/maps/${id}.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData)
      .catch(() => setFailed(true));
  }, [near, data, id]);

  // Follow the days as they cross the middle of the screen; focus or click also selects.
  useEffect(() => {
    const root = document.getElementById(chapter);
    if (!root) return;
    const items = [...root.querySelectorAll<HTMLElement>("[data-day]")];
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setDay(+(e.target as HTMLElement).dataset.day!)), { rootMargin: "-42% 0px -52% 0px" });
    items.forEach((el) => io.observe(el));
    const onFocus = (e: Event) => setDay(+(e.currentTarget as HTMLElement).dataset.day!);
    items.forEach((el) => el.addEventListener("focusin", onFocus));
    return () => {
      io.disconnect();
      items.forEach((el) => el.removeEventListener("focusin", onFocus));
    };
  }, [chapter]);

  useEffect(() => {
    const root = document.getElementById(chapter);
    root?.querySelectorAll<HTMLElement>("[data-day]").forEach((el) => el.classList.toggle("is-here", +el.dataset.day! === day));
  }, [day, chapter]);

  // A single day (a day trip) has nothing to follow: it draws as soon as the map arrives.
  useEffect(() => {
    if (!data) return;
    const items = document.getElementById(chapter)?.querySelectorAll<HTMLElement>("[data-day]") ?? [];
    if (items.length === 1) setDay(+items[0].dataset.day!);
  }, [data, chapter]);

  // Distance so far: road and rail only. Walking is counted in hours, never added to road distance.
  const sofar = (d: number) => (data ? data.legs.filter((l) => l.day <= d && !l.walk).reduce((a, l) => a + (l.km ?? 0), 0) : 0);
  const total = sofar(999);
  useEffect(() => {
    if (!data) return;
    const to = sofar(day);
    if (reduce.current) return setShown(to);
    const from = shown, t0 = performance.now(), ms = 1800;
    let raf = 0;
    const f = (t: number) => {
      const p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3);
      setShown(from + (to - from) * e);
      if (p < 1) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day, data]);

  // Delays so that one day's legs draw one after another, never all at once.
  const timing = (() => {
    const m = new Map<number, { dur: number; del: number }>();
    if (!data) return m;
    let del = 0, cur = -1;
    data.legs.forEach((l, i) => {
      if (l.day !== cur) (cur = l.day), (del = 0);
      const dur = Math.max(900, Math.min(2600, l.len * 5));
      m.set(i, { dur, del });
      del += dur * 0.9;
    });
    return m;
  })();

  const here = data?.stopOfDay[String(day)];
  const vb = data?.viewBox;

  // Elevation profile, drawn into the day that crosses the pass.
  const [profileHost, setProfileHost] = useState<HTMLElement | null>(null);
  useEffect(() => {
    if (!data?.profile) return;
    setProfileHost(document.querySelector<HTMLElement>(`#${chapter} [data-profile="${data.profile.day}"]`));
  }, [data, chapter]);

  return (
    <div ref={ref} className="jmap">
      <div className="jmap__bar">
        <div className="jmap__totals" aria-live="polite">
          <div>
            <span>{day ? `So far, day ${day}` : "So far"}</span>
            <b className="t-num">{fmtDist(shown, units)}</b>
          </div>
          <div>
            <span>Whole journey</span>
            <b className="t-num">{data ? fmtDist(total, units) : ""}</b>
          </div>
        </div>
        <fieldset className="units" style={{ margin: 0, padding: 0 }}>
          <legend className="sr-only">Distance units</legend>
          {(["mi", "km"] as const).map((u) => (
            <label key={u}>
              <input type="radio" name={`u-${id}`} value={u} checked={units === u} onChange={() => setUnits(u)} />
              {u === "mi" ? "Miles" : "Kilometres"}
            </label>
          ))}
        </fieldset>
      </div>
      <div className="jmap__frame" style={{ aspectRatio: vb ? `${vb[2]} / ${vb[3]}` : "4 / 3" }}>
        {data && vb ? (
          <>
            <svg ref={svg} viewBox={vb.join(" ")} aria-hidden="true" focusable="false">
              <defs>
                {data.legs.map((l, i) => {
                  const t = timing.get(i)!;
                  const on = day > 0 && l.day <= day;
                  return (
                    <mask key={i} id={`m-${id}-${i}`} maskUnits="userSpaceOnUse" x={vb[0]} y={vb[1]} width={vb[2]} height={vb[3]}>
                      <path
                        d={l.d}
                        pathLength={1}
                        className={`m-reveal${on ? " is-on" : ""}`}
                        style={{ strokeWidth: "calc(14px * var(--k, 1))", ["--dur" as string]: `${on && !reduce.current ? t.dur : 0}ms`, ["--del" as string]: `${on && l.day === day && !reduce.current ? t.del : 0}ms` }}
                      />
                    </mask>
                  );
                })}
              </defs>
              <BaseMap layers={data.layers} viewBox={vb} id={`b-${id}`} />
              {data.legs.map((l, i) => (
                <path key={`g${i}`} d={l.d} className="m-ghost" style={{ strokeWidth: "calc(1.2px * var(--k, 1))" }} />
              ))}
              {data.legs.map((l, i) => (
                <g key={i} mask={`url(#m-${id}-${i})`} className={`m-leg${l.day < day ? " is-past" : ""}`}>
                  {l.mode === "rail" ? (
                    <>
                      <path d={l.d} className="m-sym" style={{ strokeWidth: "calc(1.1px * var(--k, 1))" }} />
                      <path d={l.d} className="m-sym" style={{ strokeWidth: "calc(5px * var(--k, 1))", strokeDasharray: "calc(.9px * var(--k, 1)) calc(6.5px * var(--k, 1))" }} />
                    </>
                  ) : (
                    <path
                      d={l.d}
                      className="m-sym"
                      style={{
                        strokeWidth: `calc(${l.mode === "road" ? 1.7 : 1.6}px * var(--k, 1))`,
                        strokeLinecap: "round",
                        strokeDasharray:
                          l.mode === "foot" ? "0 calc(3.6px * var(--k, 1))" : l.mode === "camel" ? "calc(6px * var(--k, 1)) calc(3px * var(--k, 1)) 0 calc(3px * var(--k, 1))" : l.mode === "track" ? "calc(4px * var(--k, 1)) calc(2.5px * var(--k, 1))" : undefined,
                      }}
                    />
                  )}
                </g>
              ))}
            </svg>
            <div>
              {data.stops.map((s) => {
                const x = ((s.x - vb[0]) / vb[2]) * 100, y = ((s.y - vb[1]) / vb[3]) * 100;
                const [dx, dy] = s.label;
                const kind = s.kind === "pass" ? "pass" : s.kind === "via" ? "via" : "";
                return (
                  <span key={s.id}>
                    <button
                      type="button"
                      className={`pin${kind ? ` pin--${kind}` : ""}${here === s.id ? " is-here" : ""}`}
                      style={{ left: `${x}%`, top: `${y}%` }}
                      aria-label={`${s.name}${s.note ? `, ${s.note}` : ""}, ${dayWords(s.days)}`}
                      onClick={(e) => ((lastBtn.current = e.currentTarget), setOpen(s))}
                    />
                    <span
                      className={`plab${kind ? ` plab--${kind}` : ""}`}
                      style={{ left: `${x}%`, top: `${y}%`, transform: `translate(${dx < 0 ? "calc(-100% - 12px)" : dx > 0 ? "12px" : "-50%"},${dy < 0 ? "calc(-100% - 11px)" : dy > 0 ? "11px" : "-50%"})` }}
                    >
                      {s.name}
                    </span>
                  </span>
                );
              })}
            </div>
            <Panel s={open} onClose={() => (setOpen(null), lastBtn.current?.focus({ preventScroll: true }))} />
          </>
        ) : (
          <p className="jmap__state">{failed ? "The map could not load. Every day and distance is listed in the itinerary." : "Drawing the map"}</p>
        )}
      </div>
      <div className="jmap__legend" aria-hidden="true">
        {[...new Set((data?.legs ?? []).map((l) => l.mode))].map((m) => (
          <span key={m}>
            <LegKey mode={m} />
            {{ road: "Road", rail: "Rail", foot: "On foot", camel: "Camel", track: "Desert track" }[m]}
          </span>
        ))}
      </div>
      {data && (
        <ol className="sr-only" aria-label="Stops in order">
          {data.stops
            .filter((s) => s.kind !== "via")
            .map((s) => (
              <li key={s.id}>
                {s.name}, {dayWords(s.days)}
                {s.note ? `, ${s.note}` : ""}
              </li>
            ))}
        </ol>
      )}
      {profileHost && data?.profile && createPortal(<Profile p={data.profile} units={units} />, profileHost)}
    </div>
  );
}

/** "day 3", "days 6 and 7", "days 6, 7 and 8" */
const dayWords = (d: number[]) => (d.length === 1 ? `day ${d[0]}` : `days ${d.slice(0, -1).join(", ")} and ${d[d.length - 1]}`);

function Panel({ s, onClose }: { s: MStop | null; onClose: () => void }) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!s) return;
    close.current?.focus({ preventScroll: true });
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [s, onClose]);
  return (
    <div className={`mpanel${s ? " is-open" : ""}`} role="dialog" aria-modal="false" aria-label={s?.name ?? "Place"} aria-hidden={!s}>
      {s && (
        <>
          <button ref={close} type="button" className="mpanel__close" onClick={onClose}>
            Close
          </button>
          <h3>{s.name}</h3>
          <p className="mpanel__sub">
            {[s.nights ? `${s.nights} night${s.nights > 1 ? "s" : ""}` : null, s.note].filter(Boolean).join("; ") || "Departure"}, {dayWords(s.days)}
          </p>
          {(s.meals || s.lodging) && (
            <dl className="day__facts" style={{ marginTop: 0 }}>
              {s.meals && (
                <>
                  <dt>Meals</dt>
                  <dd>{s.meals}</dd>
                </>
              )}
              {s.lodging && (
                <>
                  <dt>Lodging</dt>
                  <dd>{s.lodging}</dd>
                </>
              )}
            </dl>
          )}
          <div className="mpanel__media">
            {s.photo ? (
              <figure>
                <Image src={s.photo.src} alt={s.photo.alt} width={s.photo.w} height={s.photo.h} sizes="320px" />
                <figcaption>{s.photo.cap}</figcaption>
              </figure>
            ) : (
              <p className="mpanel__empty">We have no photograph of {s.name} of our own yet, so none is shown.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/** Altitude along the day's road, from terrain data; passes are marked with their signposted height. */
function Profile({ p, units }: { p: NonNullable<MData["profile"]>; units: "mi" | "km" }) {
  const W = 600, H = 170, l = 46, r = 8, t = 16, b = 26;
  const maxKm = p.points[p.points.length - 1][0];
  const top = Math.max(2500, Math.ceil(Math.max(...p.points.map((x) => x[1])) / 500) * 500);
  const X = (k: number) => l + (k / maxKm) * (W - l - r), Y = (m: number) => t + (1 - m / top) * (H - t - b);
  const line = p.points.map((x) => `${X(x[0]).toFixed(1)} ${Y(x[1]).toFixed(1)}`).join("L");
  // Round figures in the reader's own units: 50 mi or 100 km steps; 2,000 ft or 1,000 m.
  const mi = units === "mi";
  const span = mi ? maxKm * KM_TO_MI : maxKm;
  const step = span > 160 ? (mi ? 50 : 100) : span > 60 ? (mi ? 25 : 50) : mi ? 5 : 10;
  const ticks = Array.from({ length: Math.floor(span / step) + 1 }, (_, i) => i * step);
  const alts = (mi ? [0, 2000, 4000, 6000, 8000, 10000, 12000].map((ft) => [ft / M_TO_FT, ft]) : [0, 1000, 2000, 3000, 4000].map((m) => [m, m])).filter(([m]) => m <= top);
  const peak = p.points.reduce((a, x) => (x[1] > a[1] ? x : a));
  const last = p.marks.length - 1;
  return (
    <figure aria-label={`Elevation along the road: highest point about ${fmtAlt(peak[1], units)}`}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-hidden="true">
        {alts.map(([m, v]) => (
          <g key={v}>
            <line x1={l} x2={W - r} y1={Y(m)} y2={Y(m)} stroke="var(--hair)" />
            <text x={l - 6} y={Y(m) + 4} textAnchor="end">
              {`${v.toLocaleString("en-US")} ${mi ? "ft" : "m"}`}
            </text>
          </g>
        ))}
        <path d={`M${X(0)} ${Y(0)}L${line}L${X(maxKm)} ${Y(0)}Z`} fill="var(--lime-deep)" />
        <path d={`M${line}`} fill="none" stroke="var(--cedar)" strokeWidth={1.3} />
        {p.marks.map(([name, km, alt], i) => {
          const x = X(km), pass = alt !== undefined;
          // The first and last names sit inside the chart, so they never meet the axis labels.
          const anchor = pass ? "end" : i === 0 ? "start" : i === last ? "end" : i % 2 ? "start" : "end";
          const dx = pass ? -5 : i === 0 ? 4 : i === last ? -4 : i % 2 ? 4 : -4;
          return (
            <g key={name}>
              {i > 0 && i < last && (
                <line x1={x} x2={x} y1={Y(pass ? alt! : 0)} y2={Y(0)} stroke={pass ? "var(--gold)" : "var(--shade)"} strokeWidth={pass ? 1.2 : 0.6} strokeDasharray={pass ? undefined : "2 2"} />
              )}
              <text x={x + dx} y={pass ? Y(alt!) - 6 : Y(0) - 6} textAnchor={anchor}>
                {name}
                {pass ? `, ${fmtAlt(alt!, units)}` : ""}
              </text>
            </g>
          );
        })}
        {ticks.map((v, i) => (
          <text key={v} x={X(mi ? v / KM_TO_MI : v)} y={H - 6} textAnchor={i ? "middle" : "start"}>
            {`${v} ${mi ? "mi" : "km"}`}
          </text>
        ))}
      </svg>
      <figcaption className="t-cap" style={{ marginTop: 4 }}>
        Elevation along the road, from terrain data
      </figcaption>
    </figure>
  );
}
