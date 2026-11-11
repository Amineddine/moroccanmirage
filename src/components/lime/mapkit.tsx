"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

/** The engraved base, already projected at build time (scripts/map). */
export type BaseLayers = { mar: string; others: string; border: string; rivers: string; relief: Record<string, string> };

/** A width in screen pixels, whatever the map's scale (`--k` is map units per pixel, see useStrokeScale). */
const px = (n: number) => ({ strokeWidth: `calc(${n}px * var(--k, 1))` });

export function BaseMap({ layers: L, viewBox: [x, y, w, h], id }: { layers: BaseLayers; viewBox: [number, number, number, number]; id: string }) {
  const coast = `${id}-coast`;
  return (
    <g aria-hidden="true">
      <rect x={x} y={y} width={w} height={h} fill="var(--sea)" />
      <path id={coast} d={L.mar + L.others} fill="none" strokeLinejoin="round" />
      {/* Water-lining: concentric strokes of the coast, the old engraver's way of drawing the sea. */}
      {[15, 10, 6, 3].map((g, i) => (
        <g key={g}>
          <use href={`#${coast}`} stroke="var(--shade)" style={px(g * 1.5)} opacity={0.05 + i * 0.03} />
          <use href={`#${coast}`} stroke="var(--sea)" style={px(g * 1.5 - 0.45)} />
        </g>
      ))}
      <path d={L.others} fill="#e7e5df" />
      <path d={L.mar} fill="var(--lime-light)" stroke="var(--cedar)" style={px(0.45)} />
      {Object.entries(L.relief).map(([lvl, d]) => (
        <path key={lvl} d={d} fill="none" stroke="var(--shade)" style={px(+lvl % 1000 === 0 ? 0.4 : 0.25)} opacity={0.14 + +lvl / 11000} />
      ))}
      <path d={L.rivers} fill="none" stroke="var(--river)" style={px(0.45)} />
      <path
        d={L.border}
        fill="none"
        stroke="var(--cedar)"
        strokeLinecap="round"
        style={{ ...px(0.7), strokeDasharray: "calc(.08px * var(--k, 1)) calc(2.2px * var(--k, 1))" }}
      />
    </g>
  );
}

/** True once the element comes within `margin` of the viewport (and stays true). */
export function useInView<T extends Element>(margin = "300px"): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [inView, set] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    if (!("IntersectionObserver" in window)) return set(true);
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && (set(true), io.disconnect()), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [margin, inView]);
  return [ref, inView];
}

/** Keeps line weights constant on screen whatever size the map is drawn at. */
export function useStrokeScale(svg: RefObject<SVGSVGElement | null>, vb?: [number, number, number, number]) {
  useEffect(() => {
    const el = svg.current;
    if (!el || !vb) return;
    const f = () => el.style.setProperty("--k", (vb[2] / (el.getBoundingClientRect().width || vb[2])).toFixed(3));
    f();
    if (!("ResizeObserver" in window)) return;
    const ro = new ResizeObserver(f);
    ro.observe(el);
    return () => ro.disconnect();
  }, [svg, vb]);
}

export const KM_TO_MI = 0.621371;
export const M_TO_FT = 3.28084;
export type Units = "mi" | "km";

/** The remembered unit choice, shared by every map on the site. */
export function useUnits(): [Units, (u: Units) => void] {
  const [u, setU] = useState<Units>("mi");
  useEffect(() => {
    try {
      const v = localStorage.getItem("mm.units");
      if (v === "km" || v === "mi") setU(v);
    } catch {
      /* private mode: miles */
    }
    const on = (e: Event) => setU((e as CustomEvent<Units>).detail);
    window.addEventListener("mm:units", on);
    return () => window.removeEventListener("mm:units", on);
  }, []);
  const set = (v: Units) => {
    setU(v);
    try {
      localStorage.setItem("mm.units", v);
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new CustomEvent("mm:units", { detail: v }));
  };
  return [u, set];
}

export const fmtDist = (km: number, u: Units) =>
  u === "mi" ? `${Math.round(km * KM_TO_MI).toLocaleString("en-US")} mi` : `${Math.round(km).toLocaleString("en-US")} km`;
export const fmtAlt = (m: number, u: Units) =>
  u === "mi" ? `${(Math.round((m * M_TO_FT) / 5) * 5).toLocaleString("en-US")} ft` : `${m.toLocaleString("en-US")} m`;
