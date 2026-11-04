"use client";

import { useEffect } from "react";

/**
 * The single reveal, for the entire site — "the mirage resolving".
 *
 * Display titles travel Archivo's width axis from condensed to 118% while they
 * come out of blur and loose tracking; body text resolves from blur; photographs
 * open outward from a horizon across their middle; route maps ink their lines.
 * The CSS carries every state (see the MOTION block at the end of globals.css);
 * this only adds `is-open`, once, with a `--i` stagger index per group.
 *
 * Nothing is hidden unless <html> carries `mm-motion`, which an inline script in
 * the layout's <head> sets before first paint — and only when the reader has not
 * asked for reduced motion. No JS, or reduced motion: everything is simply there.
 * `mm-live` tells the CSS this observer is running; until it does, a failsafe
 * animation shows everything after a few seconds so a slow hydrate never leaves
 * the page blank.
 *
 * While the Horizon transition has the screen shut (`mm-hold`), openings are
 * queued rather than played behind the curtain, and released when it parts.
 */
const SELECTOR = ".rise, .reveal, .mirage, .rmap--reveal";

export default function RevealScript() {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("mm-motion")) return;
    root.classList.add("mm-live");

    let queue: Element[] = [];
    const open = (el: Element) => {
      if (root.classList.contains("mm-hold")) queue.push(el);
      else el.classList.add("is-open");
    };
    const release = () => {
      const q = queue;
      queue = [];
      q.forEach((el) => el.classList.add("is-open"));
    };
    window.addEventListener("mm:release", release);

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          // In view, or already scrolled past: either way the reader has been
          // shown it, and it must not be left sitting at opacity 0 behind them.
          if (!e.isIntersecting && e.boundingClientRect.bottom > 0) continue;
          open(e.target);
          io.unobserve(e.target);
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
    );

    const seen = new WeakSet<Element>();
    const scan = () => {
      const fresh: Element[] = [];
      document.querySelectorAll(SELECTOR).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        fresh.push(el);
      });
      // Stagger within a group: siblings that arrive together cascade.
      const groups = new Map<Element | null, number>();
      for (const el of fresh) {
        const n = groups.get(el.parentElement) ?? 0;
        groups.set(el.parentElement, n + 1);
        (el as HTMLElement).style.setProperty("--i", String(Math.min(n, 8)));
        // Observed even when already in view: the observer fires for those at
        // once, so the first screen resolves too instead of simply appearing.
        io.observe(el);
      }
    };

    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("mm:release", release);
      root.classList.remove("mm-live");
    };
  }, []);

  return null;
}
