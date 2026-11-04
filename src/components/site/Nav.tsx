"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { whatsapp } from "@/lib/contact";
import { BRAND } from "@/data/site";

const LINKS = [
  { href: "/tours", label: "Tours" },
  { href: "/places", label: "Places" },
  { href: "/excursions", label: "Day trips" },
  { href: "/customize", label: "Plan my trip" },
  { href: "/journal", label: "Journal" },
  { href: "/about", label: "About" },
];

/**
 * The bar: brand, six destinations, and two of the three booking paths on
 * the right (the third, the planner, is a link in the row). On phones it is
 * the brand and a Menu button; the booking bar at the foot of the screen
 * carries the three paths. The open menu is modal: focus is held inside it,
 * the page behind is inert, and Escape closes it.
 */
export default function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const main = document.getElementById("main");
    const foot = document.querySelector<HTMLElement>("footer.foot");
    const book = document.querySelector<HTMLElement>(".book");
    [main, foot, book].forEach((el) => el && (open ? el.setAttribute("inert", "") : el.removeAttribute("inert")));
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const first = menuRef.current?.querySelector<HTMLElement>("a, button");
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
      if (e.key !== "Tab" || !menuRef.current) return;
      const f = [...menuRef.current.querySelectorAll<HTMLElement>("a, button")];
      const list = [btnRef.current!, ...f];
      const i = list.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && i <= 0) {
        e.preventDefault();
        list[list.length - 1].focus();
      } else if (!e.shiftKey && i === list.length - 1) {
        e.preventDefault();
        list[0].focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const current = (href: string) => (pathname === href || pathname.startsWith(href + "/") ? "page" : undefined);

  return (
    <header className="nav">
      <a href="#main" className="skip">
        Skip to content
      </a>
      <div className="nav__in wrap">
        <Link href="/" className="brand" aria-label={`${BRAND.name}, home`}>
          <span className="brand__mark" aria-hidden="true">
            <Image src="/moroccan mirage new logoo.png" alt="" width={97} height={77} priority />
          </span>
          <span className="brand__name">{BRAND.name}</span>
        </Link>
        <nav className="nav__links" aria-label="Main">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} aria-current={current(l.href)}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="nav__cta">
          <a
            className="btn btn--mint btn--sm"
            href={whatsapp("Hello, I'm looking at a private tour of Morocco and have a question.")}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`WhatsApp: message us at ${BRAND.phone} (opens WhatsApp)`}
          >
            WhatsApp
          </a>
          <Link className="btn btn--sm" href="/contact">
            Get my price
          </Link>
        </div>
        <button
          ref={btnRef}
          type="button"
          className="nav__menu"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      <div id="menu" className="menu" ref={menuRef} hidden={!open} role="dialog" aria-modal="true" aria-label="Menu">
        <div className="wrap">
          <ul className="menu__list">
            {[...LINKS, { href: "/contact", label: "Get my price" }].map((l) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={current(l.href)}>
                  <span className="sign" data-shade={l.label}>
                    {l.label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="menu__meta">
            <a className="btn btn--carbon" href={`tel:${BRAND.phoneHref.replace("tel:", "")}`}>
              Call {BRAND.phone}
            </a>
            <Link className="btn btn--white" href="/tours/the-grand-traverse">
              The Grand Traverse
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
