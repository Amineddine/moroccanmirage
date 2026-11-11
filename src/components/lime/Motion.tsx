"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { whatsapp } from "@/lib/contact";

/**
 * Page changes cross through lime. Same-origin links are handed to the router
 * inside a View Transition; the transition finishes when the new path renders.
 * Without View Transitions (or with reduced motion) links behave as usual.
 */
export function Transitions() {
  const router = useRouter();
  const path = usePathname();
  const pending = useRef<(() => void) | null>(null);

  useEffect(() => {
    pending.current?.();
    pending.current = null;
  }, [path]);

  useEffect(() => {
    const doc = document as Document & { startViewTransition?: (cb: () => Promise<void>) => unknown };
    if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      e.preventDefault();
      doc.startViewTransition!(
        () =>
          new Promise<void>((resolve) => {
            pending.current = resolve;
            router.push(url.pathname + url.search + url.hash);
            window.setTimeout(resolve, 1600);
          })
      );
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  return null;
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
