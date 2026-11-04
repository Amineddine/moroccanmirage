import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/data/site";
import { CITY_IDS, CITY_META, TOURS } from "@/data/tours";
import { whatsapp } from "@/lib/contact";
import Sign from "@/components/fs/Sign";

/** The last sign on every page: carbon, the logo on its own white plate. */
export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="foot on-dark">
      <div className="wrap">
        <div className="foot__top">
          <Sign as="p" size="m" className="foot__sign" text="One driver. The whole of Morocco." />
          <div className="foot__plate">
            <Image src="/moroccan mirage new logoo.png" alt={BRAND.name} width={363} height={289} sizes="220px" />
          </div>
        </div>
        <div className="foot__cols">
          <nav aria-label="Trips">
            <p className="foot__h">Trips</p>
            <ul>
              <li><Link href="/tours/the-grand-traverse">The Grand Traverse</Link></li>
              <li><Link href="/tours">All {TOURS.length + 1} trips</Link></li>
              <li><Link href="/places">Places</Link></li>
              <li><Link href="/excursions">Day trips</Link></li>
              <li><Link href="/journal">Journal</Link></li>
            </ul>
          </nav>
          <nav aria-label="Arrival cities">
            <p className="foot__h">Fly into</p>
            <ul>
              {CITY_IDS.map((c) => (
                <li key={c}>
                  <Link href={`/tours/${c}`}>{CITY_META[c].name}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="foot__h">Book</p>
            <ul>
              <li><Link href="/customize">Plan my trip</Link></li>
              <li><Link href="/contact">Get my price</Link></li>
              <li>
                <a href={whatsapp()} target="_blank" rel="noopener noreferrer">
                  WhatsApp {BRAND.phone}
                </a>
              </li>
              <li><a href={BRAND.phoneHref}>Call {BRAND.phone}</a></li>
              <li><a href={`mailto:${BRAND.email}`}>{BRAND.email}</a></li>
            </ul>
          </div>
          <div>
            <p className="foot__h">Who we are</p>
            <ul>
              <li><Link href="/about">About us</Link></li>
              <li><Link href="/about#booking">Booking and payment</Link></li>
            </ul>
            <p className="muted" style={{ marginTop: 12, fontSize: ".9375rem" }}>
              {BRAND.city}. It is{" "}
              <span className="num" data-live="clock" suppressHydrationWarning>
                —
              </span>{" "}
              there now.
            </p>
          </div>
        </div>
        <div className="foot__base">
          <p>
            © {year} {BRAND.name} · Private tours of Morocco since 2018
          </p>
          <ul>
            <li><Link href="/privacy">Privacy</Link></li>
            <li><Link href="/terms">Terms</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
