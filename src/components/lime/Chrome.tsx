import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/data/site";
import { whatsapp } from "@/lib/contact";
import { CITY_IDS, CITY_META } from "@/data/tours";

/** The footer: the logo on the axis, the three ways to reach us, then the index. */
export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot__top">
          <Image src="/moroccan mirage new logoo.png" alt={BRAND.name} width={363} height={289} sizes="92px" />
          <p className="t-lead" style={{ maxWidth: "26em" }}>
            Private journeys through Morocco, planned around you. A written plan and a price within 24 hours.
          </p>
          <div className="row row--center">
            <Link className="btn" href="/customize">
              Plan a journey
            </Link>
            <a className="btn btn--quiet" href={whatsapp()} target="_blank" rel="noopener noreferrer">
              WhatsApp {BRAND.phone}
            </a>
          </div>
        </div>
        <div className="foot__cols">
          <div>
            <h2>Journeys</h2>
            <ul>
              <li><Link href="/tours">All journeys</Link></li>
              <li><Link href="/tours/the-grand-traverse">The Grand Traverse</Link></li>
              <li><Link href="/excursions">Day trips</Link></li>
              <li><Link href="/customize">Plan your own</Link></li>
            </ul>
          </div>
          <div>
            <h2>Starting from</h2>
            <ul>
              {CITY_IDS.map((c) => (
                <li key={c}>
                  <Link href={`/tours/${c}`}>{CITY_META[c].name}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Moroccan Mirage</h2>
            <ul>
              <li><Link href="/about">About us</Link></li>
              <li><Link href="/about#booking">How booking works</Link></li>
              <li><Link href="/places">Places</Link></li>
              <li><Link href="/journal">Journal</Link></li>
            </ul>
          </div>
          <div>
            <h2>Contact</h2>
            <ul>
              <li><a href={BRAND.phoneHref}>{BRAND.phone}</a></li>
              <li><a href={`mailto:${BRAND.email}`}>{BRAND.email}</a></li>
              <li><Link href="/contact">Ask for a price</Link></li>
              <li>{BRAND.city}</li>
            </ul>
          </div>
        </div>
        <div className="foot__base">
          <p>
            © {year} {BRAND.name}
            <span className="foot__credit">
              <span aria-hidden="true">·</span>
              <a href="https://amineddine.online/?utm_source=moroccanmirage.com&utm_medium=footer_credit" target="_blank" rel="noopener">
                Designed &amp; built by Amineddine Znin
              </a>
            </span>
          </p>
          <p>
            <Link className="link" href="/privacy">Privacy</Link>
            {"  "}
            <span aria-hidden="true" style={{ margin: "0 10px" }}>/</span>
            <Link className="link" href="/terms">Terms</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
