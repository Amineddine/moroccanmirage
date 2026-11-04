"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

export type TourRow = {
  id: string;
  href: string;
  title: string;
  days: number;
  nights: number;
  from: string;
  route: string;
  crosses: string;
  price: string;
  signature?: boolean;
  /** The route as an SVG path in map units, for the phone glyph. */
  d: string;
  image: { src: string; alt: string; width: number; height: number };
};

/**
 * The itinerary index — typographic rows, not twenty-three posters.
 *
 * Desktop: hovering (or focusing) a row inks its route on the sticky map beside
 * the list, and a photograph of the trip follows the pointer. Phones: compact
 * cards, each with a small glyph of its own route.
 *
 * Filters are plain links (URL state, server-rendered, linkable); when they
 * change, rows that stay slide to their new places (FLIP) and new ones resolve
 * in. The count is announced politely.
 */
export default function TourIndex({
  rows,
  map,
  mapW,
  mapH,
  count,
}: {
  rows: TourRow[];
  map: ReactNode;
  mapW: number;
  mapH: number;
  count: string;
}) {
  const listRef = useRef<HTMLOListElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const peekRef = useRef<HTMLDivElement>(null);
  const prev = useRef<Map<string, DOMRect>>(new Map());
  const [hot, setHot] = useState<string | null>(null);
  const [peek, setPeek] = useState(false);

  // Which lines are in the current result, and which one is being looked at.
  useEffect(() => {
    const fig = mapRef.current;
    if (!fig) return;
    const visible = new Set(rows.map((r) => r.id));
    fig.querySelectorAll<SVGPathElement>("[data-line]").forEach((p) => {
      const id = p.dataset.line!;
      p.classList.toggle("is-out", !visible.has(id));
      p.classList.toggle("is-hot", id === hot);
    });
    fig.querySelector(".rmap")?.classList.toggle("has-hot", !!hot);
  }, [rows, hot]);

  // FLIP: rows that survive a filter change travel to their new position.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const reduced = !document.documentElement.classList.contains("mm-motion");
    const base = list.getBoundingClientRect();
    const next = new Map<string, DOMRect>();
    list.querySelectorAll<HTMLElement>("[data-row]").forEach((el) => {
      const r = el.getBoundingClientRect();
      const rel = new DOMRect(r.left - base.left, r.top - base.top, r.width, r.height);
      next.set(el.dataset.row!, rel);
      if (reduced || prev.current.size === 0) return;
      const before = prev.current.get(el.dataset.row!);
      if (before) {
        const dy = before.top - rel.top;
        const dx = before.left - rel.left;
        if (Math.abs(dy) > 1 || Math.abs(dx) > 1) {
          el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], {
            duration: 520,
            easing: "cubic-bezier(.22,1,.36,1)",
          });
        }
      } else {
        el.animate(
          [
            { opacity: 0, filter: "blur(6px)" },
            { opacity: 1, filter: "blur(0)" },
          ],
          { duration: 480, easing: "ease-out" }
        );
      }
    });
    prev.current = next;
  }, [rows]);

  // The photograph that follows the pointer — fine pointers with motion only.
  useEffect(() => {
    const el = peekRef.current;
    if (!el) return;
    const ok =
      window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1000px)").matches &&
      document.documentElement.classList.contains("mm-motion");
    if (!ok) return;
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
    const move = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const tick = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      el.style.transform = `translate3d(${x + 28}px, ${y - 110}px, 0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : 0;
    };
    window.addEventListener("pointermove", move, { passive: true });
    setPeek(true);
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);

  const hotRow = rows.find((r) => r.id === hot);

  return (
    <div className="tidx" onMouseLeave={() => setHot(null)}>
      <p className="tidx__count" aria-live="polite">
        {count}
      </p>
      <div className="tidx__grid">
        <ol className="tidx__list" ref={listRef}>
          {rows.map((r) => (
            <li key={r.id} data-row={r.id} className={r.signature ? "is-sig" : undefined}>
              <Link
                href={r.href}
                className="tidx__row"
                data-label={r.title}
                onMouseEnter={() => setHot(r.id)}
                onFocus={() => setHot(r.id)}
                onBlur={() => setHot(null)}
              >
                <span className="tidx__days">
                  <b>{String(r.days).padStart(2, "0")}</b>
                  <span>days</span>
                </span>
                <span className="tidx__main">
                  <span className="tidx__title">{r.title}</span>
                  <span className="tidx__route">{r.route}</span>
                </span>
                <span className="tidx__meta">
                  <span>From {r.from}</span>
                  <span>{r.crosses}</span>
                </span>
                <span className={`tidx__price${r.signature ? " is-price" : ""}`}>{r.price}</span>
                <svg className="tidx__glyph" viewBox={`0 0 ${mapW} ${mapH}`} aria-hidden="true">
                  <path d={r.d} />
                </svg>
                <span className="tidx__arrow" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ol>
        <div className="tidx__aside" ref={mapRef}>
          <div className="tidx__sticky">
            {map}
            <p className="tidx__caption">
              {hotRow ? (
                <>
                  <b>{hotRow.title}</b>
                  <span>{hotRow.route}</span>
                </>
              ) : (
                <span>Every line is one itinerary. Point at a row to draw its route.</span>
              )}
            </p>
          </div>
        </div>
      </div>
      <div className={`tidx__peek${peek ? " is-enabled" : ""}${hotRow ? " is-on" : ""}`} ref={peekRef} aria-hidden="true">
        {peek && hotRow && (
          <Image
            key={hotRow.id}
            src={hotRow.image.src}
            alt=""
            width={hotRow.image.width}
            height={hotRow.image.height}
            sizes="320px"
          />
        )}
      </div>
    </div>
  );
}
