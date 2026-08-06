import Link from "next/link";
import { BRAND } from "@/data/site";
import { CITY_META, CITY_IDS, TOURS } from "@/data/tours";
import { GRAND_TRAVERSE } from "@/data/grand-traverse";

/**
 * The footer is the last plane of the site, not a slab bolted underneath it.
 * Same cream field, same display type, same ledger furniture — it closes the
 * page with a statement at the scale everything else is set at, then the
 * navigation sits beneath as quiet mono rows.
 */
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="pair pair--alt">
      <div className="plane">
        <p className="plane__eyebrow">
          <i aria-hidden>✦</i>
          {BRAND.city} — {BRAND.est}
        </p>

        <p className="plane__title foot-mark">Moroccan Mirage</p>

        <p className="plane__blurb">
          Private, chauffeured journeys the length of Morocco. {TOURS.length + 1} routes, one
          driver from arrivals to departure.
        </p>

        <div className="foot-nav">
          <nav aria-label="Journeys">
            <p className="foot-h">Journeys</p>
            <ul className="foot-list">
              <li><Link href="/tours/the-grand-traverse">The Grand Traverse</Link></li>
              <li><Link href="/tours">Every itinerary</Link></li>
              <li><Link href="/places">Every place</Link></li>
              <li><Link href="/excursions">Day trips</Link></li>
              <li><Link href="/customize">Plan your own</Link></li>
            </ul>
          </nav>

          <nav aria-label="Departure cities">
            <p className="foot-h">Departing</p>
            <ul className="foot-list">
              {CITY_IDS.map((id) => (
                <li key={id}>
                  <Link href={`/tours/${id}`}>{CITY_META[id].name}</Link>
                </li>
              ))}
            </ul>
          </nav>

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

        <div className="foot-close">
          <p className="foot-close__t">
            Next fixed departure — <strong>{GRAND_TRAVERSE.dates}</strong>
          </p>
          <Link href="/contact" className="plane__cta">
            Start a journey
          </Link>
        </div>

        <div className="foot-base">
          <p className="mono-note">
            © {year} {BRAND.name}
          </p>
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
