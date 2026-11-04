"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

declare global {
  interface Window {
    __sun?: { paint: () => void };
  }
}

/**
 * What happens after a client-side navigation has rendered — never before,
 * so a click is never held:
 *  - the saffron band rolls across once (not under reduced motion);
 *  - the live sun repaints the new page's `[data-live]` slots;
 *  - focus moves to the new page's H1, so keyboard and screen-reader users
 *    start at the top of what they asked for.
 * The first load does none of this.
 */
export default function RouteEffects() {
  const pathname = usePathname();
  const first = useRef(true);
  const band = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.__sun?.paint();
    if (first.current) {
      first.current = false;
      return;
    }
    const el = band.current;
    if (el && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.classList.remove("is-on");
      void el.offsetWidth;
      el.classList.add("is-on");
    }
    const h1 = document.querySelector<HTMLElement>("#main h1");
    if (h1) {
      h1.setAttribute("tabindex", "-1");
      h1.focus({ preventScroll: true });
    }
  }, [pathname]);

  return <div ref={band} className="wipe" aria-hidden="true" />;
}
