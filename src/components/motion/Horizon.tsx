"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * Horizon cut — the page transition.
 *
 * On an internal link, two indigo halves close on the middle of the screen like
 * an eyelid while a terracotta horizon draws across the seam, carrying the name
 * of where you are going. The route changes behind it, then the halves part.
 *
 * It listens in the capture phase and prevents the click, which is exactly what
 * Next's <Link> checks for before navigating (app-dir/link.js: `if
 * (e.defaultPrevented) return`), so this owns the navigation and pushes the route
 * itself once the screen is covered.
 *
 * Left alone: modified clicks, new tabs, downloads, other origins, hash links, and
 * anything on the same path (the itinerary filters must stay instant). Under
 * reduced motion it never intercepts at all.
 */
const CLOSE_MS = 520;
const OPEN_MS = 720;
const SAFETY_MS = 5000;

type Phase = "idle" | "close" | "open";

/** Where a link goes, in two or three words, when its own text is too long to carry. */
const SECTION: [RegExp, string][] = [
  [/^\/$/, "Moroccan Mirage"],
  [/^\/tours\/the-grand-traverse/, "The Grand Traverse"],
  [/^\/tours\/[^/]+\/[^/]+/, "The itinerary"],
  [/^\/tours\/([^/]+)$/, "Tours from $1"],
  [/^\/tours/, "Every itinerary"],
  [/^\/places\/.+/, "The place"],
  [/^\/places/, "Every place"],
  [/^\/excursions\/.+/, "The day trip"],
  [/^\/excursions/, "Day trips"],
  [/^\/journal\/.+/, "The journal"],
  [/^\/journal/, "Journal"],
  [/^\/customize/, "Plan your own"],
  [/^\/contact/, "Enquire"],
  [/^\/about/, "Who we are"],
];

function labelFor(a: HTMLAnchorElement, path: string): string {
  const own = (a.dataset.label || a.getAttribute("aria-label") || a.textContent || "")
    .replace(/[→←]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (own && own.length <= 36) return own;
  for (const [re, text] of SECTION) {
    const m = path.match(re);
    if (m) return text.replace("$1", (m[1] ?? "").replace(/^\w/, (c) => c.toUpperCase()));
  }
  return "";
}

export default function Horizon() {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("idle");
  const [label, setLabel] = useState("");
  const waiting = useRef<string | null>(null);
  const busy = useRef(false);
  const timers = useRef<number[]>([]);

  const clearTimers = () => {
    timers.current.forEach((t) => clearTimeout(t));
    timers.current = [];
  };

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onClick = (e: MouseEvent) => {
      if (reduced.matches || e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!(a instanceof HTMLAnchorElement) || !a.href) return;
      if ((a.target && a.target !== "_self") || a.hasAttribute("download") || a.dataset.noHorizon !== undefined) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname) return;
      e.preventDefault();
      if (busy.current) return;
      busy.current = true;
      clearTimers();
      setLabel(labelFor(a, url.pathname));
      setPhase("close");
      document.documentElement.classList.add("mm-hold");
      waiting.current = url.pathname;
      timers.current.push(
        window.setTimeout(() => {
          router.push(url.pathname + url.search + url.hash);
          // Safety net: if the route is slow or fails, never leave the screen shut.
          timers.current.push(
            window.setTimeout(() => {
              if (waiting.current) {
                waiting.current = null;
                setPhase("open");
              }
            }, SAFETY_MS)
          );
        }, CLOSE_MS)
      );
    };
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      clearTimers();
    };
  }, [router]);

  useEffect(() => {
    if (waiting.current && pathname === waiting.current) {
      waiting.current = null;
      requestAnimationFrame(() => requestAnimationFrame(() => setPhase("open")));
    }
  }, [pathname]);

  useEffect(() => {
    if (phase !== "open") return;
    // Let the new page's reveals play as the halves part, not behind them.
    document.documentElement.classList.remove("mm-hold");
    window.dispatchEvent(new Event("mm:release"));
    const t = window.setTimeout(() => {
      clearTimers();
      setPhase("idle");
      busy.current = false;
    }, OPEN_MS);
    return () => clearTimeout(t);
  }, [phase]);

  return (
    <div className="horizon" data-phase={phase} aria-hidden="true">
      <span className="horizon__half horizon__half--top" />
      <span className="horizon__half horizon__half--bottom" />
      <span className="horizon__line" />
      <span className="horizon__label">{label}</span>
    </div>
  );
}
