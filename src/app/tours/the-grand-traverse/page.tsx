import type { Metadata } from "next";
import Link from "next/link";
import { Plane, Eyebrow, PlaneTitle, Blurb, Ledger, Opening, isGenerated } from "@/components/plane/Plane";
import Logbook from "@/components/route/Logbook";
import { routeById, routeSummary } from "@/lib/routes";
import { imperial } from "@/data/plain";
import { Words } from "@/components/plain/Plain";
import {
  GRAND_TRAVERSE as GT,
  GRAND_DAYS,
  GRAND_STAYS,
  GRAND_INCLUDED,
  GRAND_EXCLUDED,
  GRAND_PRACTICAL,
  GRAND_FAQ,
} from "@/data/grand-traverse";
import { placesInDay } from "@/data/places";
import { SITE_URL } from "@/data/site";

export const metadata: Metadata = {
  title: GT.name,
  description: GT.subtitle,
  alternates: { canonical: "/tours/the-grand-traverse" },
  openGraph: { title: `${GT.name} — Moroccan Mirage`, description: GT.subtitle, images: [{ url: GT.hero }] },
};

function dateFor(dayNo: number) {
  const [y, m, d] = GT.startDate.split("-").map(Number);
  return new Date(y, m - 1, d + (dayNo - 1)).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

/** The signature, and the only complete record on the site — hotels, meals, dates, price. */
export default function GrandTraversePage() {
  const route = routeById("grand-traverse")!;
  const places = new Map<string, string>();
  for (const d of GRAND_DAYS) for (const p of placesInDay(d.title, d.route, d.highlights)) places.set(p.id, p.name);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: GT.name,
    description: GT.subtitle,
    url: `${SITE_URL}/tours/the-grand-traverse`,
    offers: {
      "@type": "Offer",
      price: String(GT.priceFrom),
      priceCurrency: GT.currency,
      description: "Final price, per person",
      availabilityStarts: GT.startDate,
      validThrough: "2026-08-31",
    },
    itinerary: {
      "@type": "ItemList",
      numberOfItems: GRAND_DAYS.length,
      itemListElement: GRAND_DAYS.map((d) => ({ "@type": "ListItem", position: d.day, name: d.title })),
    },
    provider: { "@type": "TravelAgency", name: "Moroccan Mirage", url: SITE_URL },
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="it-head">
        <Plane>
          <Eyebrow>Our flagship trip · set dates</Eyebrow>
          <PlaneTitle as="h1">{GT.name}</PlaneTitle>
          <Blurb>{GT.subtitle}</Blurb>
          <Ledger
            entries={[
              { label: "Dates", value: GT.dates },
              { label: "How long", value: `${GT.days} days / ${GT.nights} nights` },
              { label: "The driving", value: `Round trip from Casablanca · about ${GT.distanceMi.toLocaleString("en-US")} miles` },
              { label: "Price", value: `US$${GT.priceFrom.toLocaleString("en-US")} per person, final` },
            ]}
          />
          <p className="rise cta-row">
            <Link href="/contact" className="plane__cta">
              Reserve a place
            </Link>
            <a href="#days" className="plane__cta" data-no-horizon>
              Read the twelve days
            </a>
          </p>
        </Plane>
        <Opening
          src={GT.hero}
          alt={GT.subtitle}
          caption="Twelve days, one driver, a fixed price"
          flag={isGenerated(GT.hero)}
          priority
        />
      </header>

      {/* The only price on the site, with its terms */}
      <Plane alt>
        <Eyebrow>Price and terms</Eyebrow>
        <PlaneTitle as="h2">US${GT.priceFrom.toLocaleString("en-US")} per person</PlaneTitle>
        <Blurb>
          This is the final price for the twelve days, not a starting figure — all of the driving,
          the hotels named below, the desert camp and the guides are in it. International flights
          are not. {GT.priceNote}. This price holds until {GT.quotation.validBefore}.
        </Blurb>
        <ul className="spec rise">
          <li className="spec__in">{GT.quotation.payment}</li>
          <li className="spec__in">
            This offer is valid before {GT.quotation.validBefore}. Prices may change after this
            date; we recommend booking early to secure the best price.
          </li>
          {GT.quotation.notes.map((n) => (
            <li key={n} className="spec__out">{n}</li>
          ))}
        </ul>
      </Plane>

      <Logbook
        id="days"
        route={route}
        label={`Map of the Grand Traverse: ${routeSummary(route.stops, 17)}`}
        days={GRAND_DAYS.map((d) => ({
          day: d.day,
          eyebrow: `Day ${String(d.day).padStart(2, "0")} · ${dateFor(d.day)}`,
          title: d.title,
          body: imperial(d.body),
          ledger: [
            { label: "Route", value: d.route },
            { label: "Drive", value: imperial(d.drive) },
            {
              label: "Night",
              value: d.overnight ? `${d.overnight.property}, ${d.overnight.city}` : "departure day",
            },
            { label: "Meals", value: d.meals },
          ],
          image: d.image ?? { src: GT.hero, alt: d.title },
          flag: isGenerated(d.image?.src ?? GT.hero),
        }))}
      />
      <p className="log__declare">
        The day photographs on this route are generated placeholders, marked on each image, until
        real photography of these places is in.
      </p>

      <Plane>
        <Eyebrow>Where you sleep</Eyebrow>
        <PlaneTitle as="h2">Nine hotels, all named up front</PlaneTitle>
        <Blurb>
          The only itinerary on the site with published accommodation. Every other route is quoted
          with its properties confirmed in writing before you pay.
        </Blurb>
        <Ledger
          entries={GRAND_STAYS.map((s) => ({
            label: `${s.city} · ${s.nights} ${s.nights === 1 ? "night" : "nights"}`,
            value: s.property,
          }))}
        />
      </Plane>

      <Plane alt>
        <Eyebrow>Included</Eyebrow>
        <PlaneTitle as="h2">What the price covers</PlaneTitle>
        <ul className="spec rise">
          {GRAND_INCLUDED.map((x) => (
            <li key={x} className="spec__in">{x}</li>
          ))}
          {GRAND_EXCLUDED.map((x) => (
            <li key={x} className="spec__out">{x}</li>
          ))}
        </ul>
      </Plane>

      <Plane>
        <Eyebrow>Practical</Eyebrow>
        <PlaneTitle as="h2">Before you go</PlaneTitle>
        <Ledger entries={GRAND_PRACTICAL.map((p) => ({ label: p.label, value: p.value }))} />
        <Blurb>
          Best seasons — {GT.bestSeasons}. {GT.seasonsCopy}
        </Blurb>
      </Plane>

      <Plane alt>
        <Eyebrow>Questions</Eyebrow>
        <PlaneTitle as="h2">The ones people ask</PlaneTitle>
        <dl className="faq rise">
          {GRAND_FAQ.map((f) => (
            <div key={f.q}>
              <dt>{f.q}</dt>
              <dd>{f.a}</dd>
            </div>
          ))}
        </dl>
        <Words from={[GT.subtitle, ...GRAND_DAYS.map((d) => d.body)]} />
        <p className="rise cta-row">
          <Link href="/contact" className="plane__cta">
            Reserve a place
          </Link>
          <Link href="/customize" className="plane__cta">
            Same route, my own dates
          </Link>
        </p>
      </Plane>

      {places.size > 0 && (
        <Plane>
          <Eyebrow>Places on this route</Eyebrow>
          <PlaneTitle as="h2">Where the twelve days reach</PlaneTitle>
          <p className="rise chip-row">
            {[...places.entries()].map(([id, name]) => (
              <Link key={id} href={`/places/${id}`} className="filter-chip">
                {name}
              </Link>
            ))}
          </p>
        </Plane>
      )}
    </main>
  );
}
