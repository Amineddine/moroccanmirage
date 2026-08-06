"use client";

import { useEffect } from "react";

/**
 * The single motion gesture, for the entire site.
 *
 * An opening widens from 92% to full width as it enters; the plane's type rises 16px
 * behind it in a stagger. That is the whole vocabulary — it appears on every opening
 * on every page and nowhere else.
 *
 * Implemented as one document-level observer rather than a component per element:
 * the CSS carries the states, this only adds `is-open` once. Under reduced motion the
 * observer never runs and the CSS shows everything in its final position, so nothing
 * is withheld from anyone — the page is simply already arrived.
 */
export default function RevealScript() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-open");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -4% 0px" }
    );

    const seen = new WeakSet<Element>();
    const scan = () => {
      document.querySelectorAll(".reveal, .rise").forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        // Already in view on load — show without animating in from below the fold.
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.9) el.classList.add("is-open");
        else io.observe(el);
      });
    };

    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return null;
}
