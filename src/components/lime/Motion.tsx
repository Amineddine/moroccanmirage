"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { whatsapp } from "@/lib/contact";

/**
 * Page changes cross through lime, without ever holding the navigation back.
 * The link navigates at once (Next's own Link does the work); meanwhile a lime
 * veil settles over the page and a gold hairline grows out from the centre,
 * so a slow page shows that it is coming. When the new path renders, the veil
 * lifts and the line completes.
 *
 * (An earlier version wrapped router.push in a View Transition. The browser
 * pauses rendering while a transition captures, the navigation waited on it,
 * and every click took the full 1.6 s timeout, so a first click looked dead.)
 */
export function Transitions() {
  const path = usePathname();
  const first = useRef(true);
  const [state, setState] = useState<"idle" | "leaving" | "arriving">("idle");

  // The page has hydrated: the reveal script (lib/motion-script.ts) may start marking elements now.
  useEffect(() => {
    (window as Window & { __mmHydrated?: () => void }).__mmHydrated?.();
  }, []);

  // A new path has rendered: lift the veil.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setState("arriving");
    const t = window.setTimeout(() => setState("idle"), 900);
    return () => window.clearTimeout(t);
  }, [path]);

  // Any same-origin link to another page: start the veil (never preventing the click).
  useEffect(() => {
    let safety = 0;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
      setState("leaving");
      window.clearTimeout(safety);
      // If the page never changes (a failed fetch), the veil must not stay.
      safety = window.setTimeout(() => setState((s) => (s === "leaving" ? "idle" : s)), 9000);
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      window.clearTimeout(safety);
    };
  }, []);

  return (
    <div className={`pagex is-${state}`} aria-hidden="true">
      <span className="pagex__line" />
    </div>
  );
}

/** On phones, the planner and WhatsApp stay one tap away once the opening view has passed. */
export function BookBar() {
  const [on, setOn] = useState(false);
  const path = usePathname();
  useEffect(() => {
    const f = () => setOn(window.scrollY > window.innerHeight * 0.55);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, [path]);
  if (path === "/customize") return null;
  return (
    <div className={`bookbar${on ? " is-on" : ""}`} aria-hidden={!on} inert={!on}>
      <a href={whatsapp("Hello, I'm looking at a private journey through Morocco and have a question.")} target="_blank" rel="noopener noreferrer">
        WhatsApp
      </a>
      <Link href="/customize">Plan a journey</Link>
    </div>
  );
}
