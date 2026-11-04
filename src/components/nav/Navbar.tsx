"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CITY_META, CITY_IDS } from "@/data/tours";
import { EXCURSIONS } from "@/data/excursions";
import { PLACES_BY_ID } from "@/data/places";
import { AIRPORTS, plainName } from "@/data/plain";

/**
 * Navigation. A limestone bar held off the page by one hairline; transparent
 * only where it sits over the home page's photograph. The dropdowns are ruled
 * index panels — places and departure cities — in the same hairline grid as
 * the catalogue beneath them.
 */

type Panel = "places" | "trips" | null;

/** The places people arrive already wanting to see, each said plainly. */
const NAV_PLACES = ["erg-chebbi", "marrakech", "fes", "chefchaouen", "todra", "ait-ben-haddou"];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  /**
   * The transparent bar exists to sit over the home page's full-bleed
   * photograph, and it carries its own dark scrim to stay legible there.
   * Every other route opens on paper, where that scrim is a grey wash over a
   * white page and the cream links have nothing to hold them. So the bar is
   * solid by default and only goes transparent where there is actually a
   * photograph underneath it.
   */
  const [overHero, setOverHero] = useState(false);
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
    setOverHero(Boolean(document.querySelector(".hero")));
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
      className={`navbar${!overHero || scrolled || panel || mobile ? " navbar--solid" : ""}`}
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
            Destinations
          </button>
          <button
            className={`nav-link ${panel === "trips" ? "nav-link--on" : ""}`}
            onMouseEnter={() => setPanel("trips")}
            onClick={() => setPanel(panel === "trips" ? null : "trips")}
            aria-expanded={panel === "trips"}
          >
            Tours
          </button>
          <Link href="/excursions" className="nav-link" onMouseEnter={() => setPanel(null)}>
            Day trips
          </Link>
          <Link href="/customize" className="nav-link" onMouseEnter={() => setPanel(null)}>
            Plan my trip
          </Link>
          <Link href="/journal" className="nav-link" onMouseEnter={() => setPanel(null)}>
            Travel notes
          </Link>
          <Link href="/about" className="nav-link" onMouseEnter={() => setPanel(null)}>
            About
          </Link>
          <Link href="/contact" className="nav-cta" onMouseEnter={() => setPanel(null)}>
            Get a quote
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
                <p className="plate-label mb-4">Start from somewhere you want to see</p>
                <ul className="nav-grid">
                  {NAV_PLACES.map((id) => (
                    <li key={id}>
                      <Link href={`/places/${id}`} className="nav-cell">
                        <span className="nav-cell__t">{PLACES_BY_ID[id]?.name ?? id}</span>
                        <span className="nav-cell__n">{plainName(id)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href="/places" className="nav-more">
                  All destinations →
                </Link>
              </>
            )}

            {panel === "trips" && (
              <>
                <p className="plate-label mb-4">Start from the airport you land at</p>
                <ul className="nav-grid">
                  <li>
                    <Link href="/tours/the-grand-traverse" className="nav-cell nav-cell--sig">
                      <span className="nav-cell__t">The Grand Traverse</span>
                      <span className="nav-cell__n">Flagship · 12 days · US$4,800 · April 2027</span>
                    </Link>
                  </li>
                  {CITY_IDS.map((id) => (
                    <li key={id}>
                      <Link href={`/tours/${id}`} className="nav-cell">
                        <span className="nav-cell__t">Land in {CITY_META[id].name}</span>
                        <span className="nav-cell__n">{AIRPORTS[id].code} · {CITY_META[id].epithet}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href="/tours" className="nav-more">
                  All 23 trips →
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
            <p className="plate-label mb-4">Destinations</p>
            <ul className="nav-grid nav-grid--m">
              {NAV_PLACES.map((id) => (
                <li key={id}>
                  <Link href={`/places/${id}`} className="nav-cell">
                    <span className="nav-cell__t">{PLACES_BY_ID[id]?.name ?? id}</span>
                    <span className="nav-cell__n">{plainName(id)}</span>
                  </Link>
                </li>
              ))}
            </ul>

            <p className="plate-label mt-9 mb-4">Tours</p>
            <ul className="nav-grid nav-grid--m">
              <li>
                <Link href="/tours/the-grand-traverse" className="nav-cell nav-cell--sig">
                  <span className="nav-cell__t">The Grand Traverse</span>
                  <span className="nav-cell__n">Flagship · 12 days · US$4,800</span>
                </Link>
              </li>
              {CITY_IDS.map((id) => (
                <li key={id}>
                  <Link href={`/tours/${id}`} className="nav-cell">
                    <span className="nav-cell__t">Land in {CITY_META[id].name}</span>
                    <span className="nav-cell__n">{AIRPORTS[id].code} · {CITY_META[id].epithet}</span>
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
                Plan my trip
              </Link>
              <Link href="/journal" className="nav-cta !block !text-center">
                Travel notes
              </Link>
              <Link href="/about" className="nav-cta !block !text-center">
                About us
              </Link>
              <Link href="/contact" className="nav-cta !block !text-center">
                Get a quote
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
