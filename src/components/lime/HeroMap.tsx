"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Data = {
  viewBox: [number, number, number, number];
  outline: string;
  border: string;
  lines: { id: string; name: string; href: string; days: number; d: string }[];
  labels: { name: string; x: number; y: number }[];
};

/**
 * Every journey, drawn in fine lime over the home page photograph. It waits
 * for the photograph's light to come up (the hero's noon sequence) and for the
 * browser to be idle, so it never competes with the first paint; then the
 * outline of the country appears and the journeys draw one after another, like
 * a nib, and stay. A pointer over a line names the journey; a click opens it.
 * It is decoration for keyboard and screen-reader users, who reach the same
 * journeys through the links that follow.
 */
export default function HeroMap() {
  const [data, setData] = useState<Data | null>(null);
  const [drawn, setDrawn] = useState(false);
  const [hover, setHover] = useState<Data["lines"][number] | null>(null);
  const [k, setK] = useState(1);
  const svg = useRef<SVGSVGElement>(null);
  const router = useRouter();

  useEffect(() => {
    let alive = true;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const load = () =>
      fetch("/maps/hero.json")
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((d: Data) => {
          if (!alive) return;
          setData(d);
          // After the noon sequence (about 3.6 s from the start of the page), or at once if motion is reduced.
          const wait = reduce ? 0 : Math.max(0, 3600 - performance.now());
          setTimeout(() => alive && requestAnimationFrame(() => requestAnimationFrame(() => setDrawn(true))), wait);
        })
        .catch(() => {});
    const idle = (cb: () => void) => ("requestIdleCallback" in window ? requestIdleCallback(cb, { timeout: 2500 }) : setTimeout(cb, 1200));
    if (document.readyState === "complete") idle(load);
    else window.addEventListener("load", () => idle(load), { once: true });
    return () => {
      alive = false;
    };
  }, []);

  // Line weights stay the same on screen whatever size the map is drawn at.
  useEffect(() => {
    const el = svg.current;
    if (!el || !data) return;
    const f = () => {
      const v = data.viewBox[2] / (el.getBoundingClientRect().width || data.viewBox[2]);
      el.style.setProperty("--k", v.toFixed(3));
      setK(v);
    };
    f();
    const ro = new ResizeObserver(f);
    ro.observe(el);
    return () => ro.disconnect();
  }, [data]);

  if (!data) return null;
  const n = data.lines.length;
  return (
    <div className={`hmap${drawn ? " is-drawn" : ""}${hover ? " is-hover" : ""}`} aria-hidden="true">
      <svg ref={svg} viewBox={data.viewBox.join(" ")} focusable="false">
        <path d={data.outline} className="hmap__land" />
        <path d={data.border} className="hmap__border" />
        {data.lines.map((l, i) => {
          const delay = { transitionDelay: drawn ? `${900 + Math.round((i / n) * 4200)}ms, 0ms` : "0ms" };
          const on = hover?.id === l.id ? " is-on" : "";
          return (
            <g key={l.id}>
              {/* A faint dark halo keeps the light line visible on the pale sky as well as on the palms. */}
              <path d={l.d} pathLength={1} className={`hmap__line hmap__halo${on}`} style={delay} />
              <path d={l.d} pathLength={1} className={`hmap__line${on}`} style={delay} />
            </g>
          );
        })}
        {data.labels.map((t) => (
          <g key={t.name} className="hmap__place">
            <circle cx={t.x} cy={t.y} r={2 * k} />
            <text x={t.x + 6 * k} y={t.y + 4 * k} style={{ fontSize: 12 * k }}>
              {t.name}
            </text>
          </g>
        ))}
        {/* Wide invisible strokes make a fine line easy to point at. */}
        {data.lines.map((l) => (
          <path
            key={`h-${l.id}`}
            d={l.d}
            className="hmap__hit"
            onPointerEnter={() => setHover(l)}
            onPointerLeave={() => setHover((h) => (h?.id === l.id ? null : h))}
            onClick={() => router.push(l.href)}
          />
        ))}
      </svg>
      <p className="hmap__name">{hover ? `${hover.name}, ${hover.days} days` : ""}</p>
    </div>
  );
}
