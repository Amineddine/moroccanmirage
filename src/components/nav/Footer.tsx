import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/data/site";
import { CITY_META, CITY_IDS } from "@/data/tours";
import { coverage } from "@/lib/catalogue";
import { CoverageMeter } from "@/components/wall/Wall";

/**
 * The footer is the last cell of the wall, not a separate slab: the same gold
 * hairline grout, the same cream cells. It carries the coverage meter, because
 * the honest state of the catalogue belongs on every page rather than only where
 * it flatters us.
 */
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-gold/30 bg-abyss">
      <div className="mx-auto max-w-[1220px] px-6 py-16 lg:px-12 md:py-20">
        <CoverageMeter metrics={coverage()} />

        <div className="foot-grid">
          <div className="foot-cell foot-cell--wide">
            <Image
              src="/moroccan mirage new logoo.png"
              alt="Moroccan Mirage"
              width={168}
              height={112}
              className="h-14 w-auto object-contain"
            />
            <p className="mt-5 max-w-[36ch] text-[14.5px] leading-[1.75] text-muted">
              Private, chauffeured travel across Morocco. Twenty-three itineraries built day by
              day, from the Sahara to the imperial cities.
            </p>
            <p className="mono-note mt-6">
              {BRAND.city} · {BRAND.est}
            </p>
          </div>

          <div className="foot-cell">
            <p className="plate-label">Start here</p>
            <ul className="foot-list">
              <li>
                <Link href="/places">Every place</Link>
              </li>
              <li>
                <Link href="/tours">All itineraries</Link>
              </li>
              <li>
                <Link href="/tours/the-grand-traverse">The Grand Traverse</Link>
              </li>
              <li>
                <Link href="/excursions">Day trips</Link>
              </li>
            </ul>
          </div>

          <div className="foot-cell">
            <p className="plate-label">Departure cities</p>
            <ul className="foot-list">
              {CITY_IDS.map((id) => (
                <li key={id}>
                  <Link href={`/tours/${id}`}>{CITY_META[id].name}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="foot-cell">
            <p className="plate-label">Talk to us</p>
            <ul className="foot-list">
              <li>
                <a href={BRAND.phoneHref}>{BRAND.phone}</a>
              </li>
              <li>
                <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
              </li>
              <li>
                <Link href="/about">About us</Link>
              </li>
              <li>
                <Link href="/contact">Enquire</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 border-t border-bone/10 pt-6">
          <p className="mono-note">
            © {year} {BRAND.name}
          </p>
          <ul className="flex flex-wrap gap-x-7 gap-y-2">
            <li>
              <Link href="/privacy" className="mono-note hover:!text-gold">
                Privacy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="mono-note hover:!text-gold">
                Terms
              </Link>
            </li>
            <li>
              <Link href="/about#booking" className="mono-note hover:!text-gold">
                Booking &amp; payment
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
