import Image from "next/image";
import Link from "next/link";
import RouteMap from "@/components/route/RouteMap";
import { BRAND } from "@/data/site";
import { CITY_META, CITY_IDS, TOURS } from "@/data/tours";
import { allRoutes } from "@/lib/routes";

/**
 * The footer is night: the one indigo ground that closes every page, with the
 * whole network of routes drawn faintly behind the brand — the same map the
 * site opens on, seen after dark.
 */
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__brand">
          <Image
            src="/moroccan mirage new logoo.png"
            alt="Moroccan Mirage"
            width={363}
            height={289}
            className="foot-logo"
          />
          <p className="footer__line">
            Private, chauffeured trips the length of Morocco, for travelers from the US, UK and
            Australia. {TOURS.length + 1} routes, one driver from the airport to your last day.
          </p>
          <p className="footer__where">
            {BRAND.city} — {BRAND.est}
          </p>
        </div>

        <div className="footer__map" aria-hidden="true">
          <RouteMap
            lines={allRoutes().map((r) => ({ id: r.id, stops: r.stops, tone: "light", weight: 1.4 }))}
            labels="none"
            draw="static"
            graticule
            label=""
            className="rmap--on-dark rmap--quiet"
          />
        </div>

        <div className="foot-nav">
          <nav aria-label="Journeys">
            <p className="foot-h">Trips</p>
            <ul className="foot-list">
              <li><Link href="/tours/the-grand-traverse">The Grand Traverse</Link></li>
              <li><Link href="/tours">All 23 trips</Link></li>
              <li><Link href="/places">Where we go</Link></li>
              <li><Link href="/excursions">Day trips</Link></li>
              <li><Link href="/customize">Plan my trip</Link></li>
              <li><Link href="/journal">Travel notes</Link></li>
            </ul>
          </nav>

          <nav aria-label="Departure cities">
            <p className="foot-h">Fly into</p>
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
              <li><Link href="/about">Who we are</Link></li>
              <li><Link href="/contact">Get a quote</Link></li>
            </ul>
          </div>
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
