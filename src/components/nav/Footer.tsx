import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/data/site";
import { CITY_META, CITY_IDS } from "@/data/tours";
import { coverage } from "@/lib/catalogue";
import { CoverageMeter } from "@/components/plane/CoverageMeter";

/**
 * The footer is the last plane of the page — the same cream field, the same type
 * scale, no grid of cells. It carries the coverage meter so the honest state of
 * the catalogue appears on every page rather than only where it flatters us.
 */
export default function Footer() {
  const year = new Date().getFullYear();
  const metrics = coverage().filter((m) => m.label !== "Real photographs");

  return (
    <footer className="pair pair--alt">
      <div className="plane">
        <p className="plane__eyebrow">
          <i aria-hidden>✦</i>
          {BRAND.city} — {BRAND.est}
        </p>

        <Image
          src="/moroccan mirage new logoo.png"
          alt="Moroccan Mirage"
          width={300}
          height={200}
          className="foot-logo"
        />

        <p className="plane__blurb">
          Private, chauffeured travel across Morocco. Twenty-three itineraries built day by day,
          from the Sahara to the imperial cities.
        </p>

        <div className="foot-cols">
          <div>
            <p className="foot-h">Start here</p>
            <ul className="foot-list">
              <li><Link href="/places">Every place</Link></li>
              <li><Link href="/tours">All itineraries</Link></li>
              <li><Link href="/tours/the-grand-traverse">The Grand Traverse</Link></li>
              <li><Link href="/excursions">Day trips</Link></li>
              <li><Link href="/customize">Plan your own</Link></li>
            </ul>
          </div>
          <div>
            <p className="foot-h">Departure cities</p>
            <ul className="foot-list">
              {CITY_IDS.map((id) => (
                <li key={id}><Link href={`/tours/${id}`}>{CITY_META[id].name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="foot-h">Talk to us</p>
            <ul className="foot-list">
              <li><a href={BRAND.phoneHref}>{BRAND.phone}</a></li>
              <li><a href={`mailto:${BRAND.email}`}>{BRAND.email}</a></li>
              <li><Link href="/about">About us</Link></li>
              <li><Link href="/contact">Enquire</Link></li>
            </ul>
          </div>
        </div>

        <div style={{ maxWidth: "760px" }}>
          <CoverageMeter metrics={metrics} />
        </div>

        <div className="foot-base">
          <p className="mono-note">© {year} {BRAND.name}</p>
          <ul className="foot-legal">
            <li><Link href="/privacy">Privacy</Link></li>
            <li><Link href="/terms">Terms</Link></li>
            <li><Link href="/about#booking">Booking &amp; payment</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
