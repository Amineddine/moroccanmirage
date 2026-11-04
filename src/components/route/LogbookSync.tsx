"use client";

import { useEffect } from "react";

/**
 * Keeps a logbook's sticky map in step with the day being read.
 *
 * The server renders the whole page — the days and the map, fully drawn — so
 * without JavaScript the reader still gets the complete route. This only
 * listens to scroll and writes three things: `--draw` on the map (how much of
 * the line is inked, interpolated through the current day so the line advances
 * as you read rather than in jumps), `is-current` / `is-past` on the nodes, and
 * the "Day 04 · Erg Chebbi" caption.
 */
export default function LogbookSync({
  rootId,
  mapId,
  marks,
  stops,
}: {
  rootId: string;
  mapId: string;
  /** Per day: line fraction reached by the end of it, the stop it ends at, its caption. */
  marks: { frac: number; stop: string; label: string }[];
  /** Every stop on the line with the fraction at which the line reaches it. */
  stops: { id: string; frac: number }[];
}) {
  useEffect(() => {
    const root = document.getElementById(rootId);
    const map = document.getElementById(mapId);
    if (!root || !map) return;
    const days = [...root.querySelectorAll<HTMLElement>("[data-log-day]")];
    const captions = [...root.querySelectorAll<HTMLElement>("[data-log-now]")];
    const nodes = new Map<string, Element[]>();
    map.querySelectorAll("[data-stop]").forEach((el) => {
      const id = el.getAttribute("data-stop")!;
      nodes.set(id, [...(nodes.get(id) ?? []), el]);
    });

    let current = -2;
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.45;
      let i = -1;
      let p = 0;
      for (let k = 0; k < days.length; k++) {
        const r = days[k].getBoundingClientRect();
        if (r.top <= line) {
          i = k;
          p = Math.min(1, Math.max(0, (line - r.top) / Math.max(1, r.height)));
        }
      }
      const from = i <= 0 ? 0 : marks[i - 1].frac;
      const to = i < 0 ? 0 : marks[i].frac;
      // A day's leg is inked over the first two-thirds of reading it, so the
      // line has arrived by the time the photograph of the destination is up.
      const draw = i < 0 ? 0 : from + (to - from) * Math.min(1, p * 1.5);
      map.style.setProperty("--draw", draw.toFixed(4));
      for (const s of stops) {
        nodes.get(s.id)?.forEach((el) => el.classList.toggle("is-past", s.frac <= draw + 0.0005));
      }
      if (i !== current) {
        current = i;
        nodes.forEach((els) => els.forEach((el) => el.classList.remove("is-current")));
        const stop = i >= 0 ? marks[i].stop : stops[0]?.id;
        if (stop) nodes.get(stop)?.forEach((el) => el.classList.add("is-current"));
        days.forEach((d, k) => d.classList.toggle("is-current", k === i));
        const text = i >= 0 ? marks[i].label : "Before day one";
        captions.forEach((c) => (c.textContent = text));
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    map.classList.add("is-synced");
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      map.classList.remove("is-synced");
    };
  }, [rootId, mapId, marks, stops]);

  return null;
}
