"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CITY_META, CITY_IDS } from "@/data/tours";
import { EXCURSIONS } from "@/data/excursions";

/**
 * Navigation carries the concept: the dropdowns are miniature walls, not text
 * menus. Each panel is a grid of arch-plated cells with gold hairline grout —
 * the same tessellation as the page beneath it, so opening the nav reads as the
 * wall extending downward rather than as a separate UI layer.
 */

type Panel = "places" | "trips" | null;

const NAV_PLACES = [
  { id: "erg-chebbi", name: "Erg Chebbi", note: "The dunes" },
  { id: "todra", name: "Todra Gorge", note: "The canyon" },
  { id: "dades", name: "Dades Valley", note: "Kasbah country" },
  { id: "fes", name: "Fes", note: "The oldest medina" },
  { id: "marrakech", name: "Marrakech", note: "The red city" },
  { id: "chefchaouen", name: "Chefchaouen", note: "The blue city" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [mobile, setMobile] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setPanel(null);
    setMobile(false);
  }, [pathname]);

  useEffect(() => {
    document.documentElement.style.overflow = mobile ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [mobile]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPanel(null);
        setMobile(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header
      className={`navbar${scrolled || panel || mobile ? " navbar--solid" : ""}`}
      onMouseLeave={() => setPanel(null)}
    >
      <div className="navbar__inner mx-auto flex max-w-[1400px] items-center justify-between gap-6 px-6 py-4 lg:px-10">
        <Link href="/" className="flex items-center gap-3" aria-label="Moroccan Mirage — home">
          <Image
            src="/moroccan mirage new logoo.png"
            alt=""
            width={300}
            height={200}
            priority
            className="navbar__logo object-contain"
          />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          <button
            className={`nav-link ${panel === "places" ? "nav-link--on" : ""}`}
            onMouseEnter={() => setPanel("places")}
            onClick={() => setPanel(panel === "places" ? null : "places")}
            aria-expanded={panel === "places"}
          >
            Places
          </button>
          <button
            className={`nav-link ${panel === "trips" ? "nav-link--on" : ""}`}
            onMouseEnter={() => setPanel("trips")}
            onClick={() => setPanel(panel === "trips" ? null : "trips")}
            aria-expanded={panel === "trips"}
          >
            Itineraries
          </button>
          <Link href="/excursions" className="nav-link" onMouseEnter={() => setPanel(null)}>
            Day trips
          </Link>
          <Link href="/customize" className="nav-link" onMouseEnter={() => setPanel(null)}>
            Plan your own
          </Link>
          <Link href="/journal" className="nav-link" onMouseEnter={() => setPanel(null)}>
            Journal
          </Link>
          <Link href="/about" className="nav-link" onMouseEnter={() => setPanel(null)}>
            About
          </Link>
          <Link href="/contact" className="nav-cta" onMouseEnter={() => setPanel(null)}>
            Enquire
          </Link>
        </nav>

        <button
          className="nav-link md:hidden"
          onClick={() => setMobile((v) => !v)}
          aria-expanded={mobile}
        >
          {mobile ? "Close" : "Menu"}
        </button>
      </div>

      {/* dropdown panels — miniature walls */}
      {panel && (
        <div className="hidden border-t border-gold/30 bg-night/98 backdrop-blur md:block">
          <div className="mx-auto max-w-[1220px] px-6 py-8 lg:px-12">
            {panel === "places" && (
              <>
                <p className="plate-label mb-4">Start from a place</p>
                <ul className="nav-grid">
                  {NAV_PLACES.map((p) => (
                    <li key={p.id}>
                      <Link href={`/places/${p.id}`} className="nav-cell">
                        <span className="nav-cell__t">{p.name}</span>
                        <span className="nav-cell__n">{p.note}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href="/places" className="nav-more">
                  Every place →
                </Link>
              </>
            )}

            {panel === "trips" && (
              <>
                <p className="plate-label mb-4">Start from a departure city</p>
                <ul className="nav-grid">
                  <li>
                    <Link href="/tours/the-grand-traverse" className="nav-cell nav-cell--sig">
                      <span className="nav-cell__t">The Grand Traverse</span>
                      <span className="nav-cell__n">12 days · $4,800 · 1 April 2027</span>
                    </Link>
                  </li>
                  {CITY_IDS.map((id) => (
                    <li key={id}>
                      <Link href={`/tours/${id}`} className="nav-cell">
                        <span className="nav-cell__t">From {CITY_META[id].name}</span>
                        <span className="nav-cell__n">{CITY_META[id].epithet}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href="/tours" className="nav-more">
                  All itineraries →
                </Link>
              </>
            )}
          </div>
        </div>
      )}

      {/* mobile */}
      {mobile && (
        <div className="h-[calc(100dvh-72px)] overflow-y-auto border-t border-gold/30 bg-night md:hidden">
          <div className="px-6 py-8">
            <p className="plate-label mb-4">Places</p>
            <ul className="nav-grid nav-grid--m">
              {NAV_PLACES.map((p) => (
                <li key={p.id}>
                  <Link href={`/places/${p.id}`} className="nav-cell">
                    <span className="nav-cell__t">{p.name}</span>
                    <span className="nav-cell__n">{p.note}</span>
                  </Link>
                </li>
              ))}
            </ul>

            <p className="plate-label mt-9 mb-4">Itineraries</p>
            <ul className="nav-grid nav-grid--m">
              <li>
                <Link href="/tours/the-grand-traverse" className="nav-cell nav-cell--sig">
                  <span className="nav-cell__t">The Grand Traverse</span>
                  <span className="nav-cell__n">12 days · $4,800</span>
                </Link>
              </li>
              {CITY_IDS.map((id) => (
                <li key={id}>
                  <Link href={`/tours/${id}`} className="nav-cell">
                    <span className="nav-cell__t">From {CITY_META[id].name}</span>
                    <span className="nav-cell__n">{CITY_META[id].epithet}</span>
                  </Link>
                </li>
              ))}
            </ul>

            <p className="plate-label mt-9 mb-4">Day trips</p>
            <ul className="nav-grid nav-grid--m">
              {EXCURSIONS.slice(0, 4).map((e) => (
                <li key={e.id}>
                  <Link href={`/excursions/${e.id}`} className="nav-cell">
                    <span className="nav-cell__t">{e.location}</span>
                    <span className="nav-cell__n">{e.duration}</span>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-10 flex flex-col gap-3">
              <Link href="/customize" className="nav-cta !block !text-center">
                Plan your own
              </Link>
              <Link href="/journal" className="nav-cta !block !text-center">
                Journal
              </Link>
              <Link href="/about" className="nav-cta !block !text-center">
                About us
              </Link>
              <Link href="/contact" className="nav-cta !block !text-center">
                Enquire
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
