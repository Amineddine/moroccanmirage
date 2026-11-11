"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BRAND } from "@/data/site";
import { whatsapp } from "@/lib/contact";

const LEFT = [
  { href: "/tours", label: "Journeys" },
  { href: "/excursions", label: "Day trips" },
  { href: "/places", label: "Places" },
  { href: "/journal", label: "Journal" },
];
const RIGHT = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];
const WA_TEXT = "Hello, I'm looking at a private journey through Morocco and have a question.";

/**
 * The navigation is split either side of the logo, on the page's one axis.
 * The booking paths (WhatsApp and the planner) are in it on every page; on
 * phones the planner stays in the bar and the rest open in a quiet sheet.
 */
export default function Nav() {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // Close on navigation.
  useEffect(() => setOpen(false), [path]);

  // The sheet traps focus while open and gives it back on close.
  useEffect(() => {
    if (!open) return;
    const el = sheet.current;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const first = el?.querySelector<HTMLElement>("a,button");
    first?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key !== "Tab" || !el) return;
      const f = [...el.querySelectorAll<HTMLElement>("a,button")];
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) (e.preventDefault(), f[f.length - 1].focus());
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) (e.preventDefault(), f[0].focus());
    };
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", key);
      opener.current?.focus();
    };
  }, [open]);

  const cur = (href: string) => (path === href || (href !== "/" && path.startsWith(href + "/")) ? "page" : undefined);

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className={`nav${scrolled ? " is-scrolled" : ""}`}>
        <div className="wrap nav__in">
          <nav className="nav__l" aria-label="Main">
            <Link className="nav__plan-m ul" href="/customize">
              Plan
            </Link>
            {LEFT.map((l) => (
              <Link key={l.href} className="nav__a" href={l.href} aria-current={cur(l.href)}>
                {l.label}
              </Link>
            ))}
          </nav>
          <Link className="nav__brand" href="/" aria-label={`${BRAND.name}, home`}>
            <Image src="/moroccan mirage new logoo.png" alt={BRAND.name} width={363} height={289} priority sizes="80px" />
          </Link>
          <div className="nav__r">
            {RIGHT.map((l) => (
              <Link key={l.href} className="nav__a" href={l.href} aria-current={cur(l.href)}>
                {l.label}
              </Link>
            ))}
            <a className="nav__a" href={whatsapp(WA_TEXT)} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp us at ${BRAND.phone} (opens WhatsApp)`}>
              WhatsApp
            </a>
            <Link className="nav__a" href="/customize" aria-current={cur("/customize")}>
              Plan a journey
            </Link>
            <button ref={opener} type="button" className="nav__menu" aria-expanded={open} aria-controls="sheet" onClick={() => setOpen(true)}>
              Menu
            </button>
          </div>
        </div>
      </header>

      <div id="sheet" ref={sheet} className={`sheet${open ? " is-open" : ""}`} role="dialog" aria-modal="true" aria-label="Menu" aria-hidden={!open} inert={!open}>
        <div className="sheet__top">
          <Link href="/" aria-label={`${BRAND.name}, home`}>
            <Image src="/moroccan mirage new logoo.png" alt="" width={363} height={289} sizes="64px" />
          </Link>
          <button type="button" className="sheet__close" onClick={() => setOpen(false)}>
            Close
          </button>
        </div>
        <ul className="sheet__links">
          {[...LEFT, { href: "/customize", label: "Plan a journey" }, ...RIGHT].map((l, i) => (
            <li key={l.href} style={{ "--i": i } as React.CSSProperties}>
              <Link href={l.href} aria-current={cur(l.href)}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="sheet__foot">
          <a className="btn" href={whatsapp(WA_TEXT)} target="_blank" rel="noopener noreferrer">
            WhatsApp us
          </a>
          <p className="t-cap">{BRAND.phone}</p>
          <p className="t-cap">{BRAND.email}</p>
        </div>
      </div>
    </>
  );
}
