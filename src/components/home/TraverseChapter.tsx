"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";

export type TravDay = {
  day: number;
  date: string;
  title: string;
  route: string;
  drive: string;
  night: string;
  image: { src: string; alt: string; width: number; height: number };
  flag: boolean;
};

/**
 * The Grand Traverse, told sideways.
 *
 * On a wide screen with motion allowed, the chapter pins and the twelve days
 * travel horizontally as you scroll down, while the map beside them inks the
 * route day by day. Everywhere else — phones, reduced motion, no JavaScript —
 * it is a native swipe row with scroll-snap and the same map, driven by the
 * row's own scroll position. Both modes have previous/next buttons, so it is
 * never only reachable by a gesture.
 */
export default function TraverseChapter({
  days,
  marks,
  map,
  mapId,
  head,
}: {
  days: TravDay[];
  marks: { frac: number; stop: string }[];
  map: ReactNode;
  mapId: string;
  head: ReactNode;
}) {
  const section = useRef<HTMLElement>(null);
  const port = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const [pinned, setPinned] = useState(false);
  const [current, setCurrent] = useState(0);
  const travel = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1000px) and (min-height: 560px)");
    const decide = () => setPinned(mq.matches && document.documentElement.classList.contains("mm-motion"));
    decide();
    mq.addEventListener("change", decide);
    return () => mq.removeEventListener("change", decide);
  }, []);

  useEffect(() => {
    const sec = section.current, vp = port.current, tr = track.current;
    const fig = document.getElementById(mapId);
    if (!sec || !vp || !tr || !fig) return;
    const nodes = new Map<string, Element[]>();
    fig.querySelectorAll("[data-stop]").forEach((el) => {
      const id = el.getAttribute("data-stop")!;
      nodes.set(id, [...(nodes.get(id) ?? []), el]);
    });
    const n = days.length;
    let last = -1;
    let raf = 0;

    // How far the track has to travel sideways. The distance you scroll to do
    // it is set in CSS (470svh), so nothing here changes the page's height.
    const measure = () => {
      travel.current = pinned ? Math.max(0, tr.scrollWidth - vp.clientWidth) : 0;
      if (!pinned) tr.style.transform = "";
    };

    const paint = (p: number) => {
      const f = p * (n - 1);
      const lo = Math.floor(f), hi = Math.min(n - 1, lo + 1);
      const draw = marks[lo].frac + (marks[hi].frac - marks[lo].frac) * (f - lo);
      fig.style.setProperty("--draw", draw.toFixed(4));
      const i = Math.round(f);
      if (i !== last) {
        last = i;
        setCurrent(i);
        nodes.forEach((els) => els.forEach((el) => el.classList.remove("is-current")));
        nodes.get(marks[i].stop)?.forEach((el) => el.classList.add("is-current"));
      }
    };

    const update = () => {
      raf = 0;
      if (pinned) {
        // Re-read the distance each frame rather than trusting one measurement
        // taken at mount: if that one was taken before the layout settled — a
        // port of zero width, say — the track gets shoved past its own end and
        // the days disappear off the side. Reading it here costs nothing (a
        // transform does not invalidate layout) and repairs itself.
        const w = tr.scrollWidth - vp.clientWidth;
        if (w > 0) travel.current = w;
        const r = sec.getBoundingClientRect();
        const run = Math.max(1, sec.offsetHeight - window.innerHeight);
        const p = Math.min(1, Math.max(0, -r.top / run));
        tr.style.transform = `translate3d(${(-p * travel.current).toFixed(1)}px,0,0)`;
        paint(p);
      } else {
        const max = tr.scrollWidth - tr.clientWidth;
        paint(max > 0 ? Math.min(1, Math.max(0, tr.scrollLeft / max)) : 0);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };

    /**
      * When the days are a sideways row rather than a pinned track, a mouse
      * wheel does nothing to them: a desktop reader would see day one, scroll,
      * and sail straight past the other eleven. So a vertical wheel over the
      * row moves the row — and stops doing so the moment the row is at either
      * end, which hands the page back its scroll instead of trapping it.
      */
    const onWheel = (e: WheelEvent) => {
      if (pinned || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const max = tr.scrollWidth - tr.clientWidth;
      if (max <= 0) return;
      if ((e.deltaY < 0 && tr.scrollLeft <= 0) || (e.deltaY > 0 && tr.scrollLeft >= max - 1)) return;
      e.preventDefault();
      tr.scrollLeft += e.deltaY;
    };

    fig.classList.add("is-synced");
    measure();
    update();
    const target: EventTarget = pinned ? window : tr;
    target.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    if (!pinned) tr.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      cancelAnimationFrame(raf);
      target.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      tr.removeEventListener("wheel", onWheel);
      tr.style.transform = "";
    };
  }, [pinned, days.length, marks, mapId]);

  const step = (dir: 1 | -1) => {
    const tr = track.current, sec = section.current;
    if (!tr || !sec) return;
    const to = Math.min(days.length - 1, Math.max(0, current + dir));
    const behavior: ScrollBehavior = document.documentElement.classList.contains("mm-motion")
      ? "smooth"
      : "auto";
    if (pinned) {
      const top = sec.getBoundingClientRect().top + window.scrollY;
      const run = Math.max(1, sec.offsetHeight - window.innerHeight);
      window.scrollTo({ top: top + (run * to) / (days.length - 1) + 1, behavior });
    } else {
      const panel = tr.children[to] as HTMLElement | undefined;
      if (panel) tr.scrollTo({ left: panel.offsetLeft - tr.offsetLeft, behavior });
    }
  };

  return (
    <section ref={section} className={`trav${pinned ? " trav--pinned" : ""}`} aria-label="The Grand Traverse, day by day">
      <div className="trav__pin">
        <div className="trav__side">
          {head}
          <div className="trav__map">{map}</div>
          <div className="trav__nav">
            <button type="button" onClick={() => step(-1)} disabled={current === 0} aria-label="Previous day">
              <span aria-hidden="true">←</span>
            </button>
            <span className="trav__pos" aria-live="polite">
              Day {String(current + 1).padStart(2, "0")} <i>of {days.length}</i>
            </span>
            <button type="button" onClick={() => step(1)} disabled={current === days.length - 1} aria-label="Next day">
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
        <div className="trav__port" ref={port}>
          <ol className="trav__track" ref={track} tabIndex={pinned ? undefined : 0} aria-label="Twelve days">
            {days.map((d, i) => (
              <li key={d.day} className={`trav__day${i === current ? " is-current" : ""}`}>
                <p className="trav__num" aria-hidden="true">
                  {String(d.day).padStart(2, "0")}
                </p>
                <p className="trav__date">
                  Day {d.day} · {d.date}
                </p>
                <h3 className="trav__title">{d.title}</h3>
                <p className="trav__route">{d.route}</p>
                <span className="trav__img">
                  <Image src={d.image.src} alt={d.image.alt} width={d.image.width} height={d.image.height} sizes="(min-width: 1000px) 30vw, 80vw" />
                  {d.flag && <span className="photo-flag">Generated image</span>}
                </span>
                <dl className="trav__facts">
                  <div>
                    <dt>Drive</dt>
                    <dd>{d.drive}</dd>
                  </div>
                  <div>
                    <dt>Night</dt>
                    <dd>{d.night}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
