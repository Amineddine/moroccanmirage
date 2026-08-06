import type { Metadata } from "next";
import Link from "next/link";
import Tile from "@/components/wall/Tile";
import { Wall, Stack } from "@/components/wall/Wall";
import {
  GRAND_TRAVERSE as GT,
  GRAND_DAYS,
  GRAND_STAYS,
  GRAND_INCLUDED,
  GRAND_EXCLUDED,
  GRAND_PRACTICAL,
  GRAND_FAQ,
} from "@/data/grand-traverse";
import { placesInDay, REGIONS } from "@/data/places";
import { SITE_URL } from "@/data/site";

export const metadata: Metadata = {
  title: GT.name,
  description: GT.subtitle,
  alternates: { canonical: "/tours/the-grand-traverse" },
  openGraph: {
    title: `${GT.name} — Moroccan Mirage`,
    description: GT.subtitle,
    images: [{ url: GT.hero, alt: GT.name }],
  },
};

/** Per-day date, derived from the fixed departure. Day 1 = startDate. */
function dateFor(dayNo: number) {
  const [y, m, d] = GT.startDate.split("-").map(Number);
  return new Date(y, m - 1, d + (dayNo - 1)).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

/**
 * The signature product, and the only priced one. It is also the only itinerary
 * with named hotels, meals and fixed dates — so it is the one page where the tile
 * renders a complete record rather than a partial one.
 */
export default function GrandTraversePage() {
  const places = new Map<string, string>();
  for (const d of GRAND_DAYS) {
    for (const p of placesInDay(d.title, d.route, d.highlights)) places.set(p.id, p.name);
  }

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
      itemListElement: GRAND_DAYS.map((d) => ({
        "@type": "ListItem",
        position: d.day,
        name: d.title,
      })),
    },
    provider: { "@type": "TravelAgency", name: "Moroccan Mirage", url: SITE_URL },
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="mx-auto max-w-[1220px] px-6 pt-28 pb-12 lg:px-12 md:pt-36">
        <nav className="mono-note mb-7">
          <Link href="/tours" className="hover:text-gold">
            Itineraries
          </Link>
          <span className="text-faint"> / Signature</span>
        </nav>

        <p className="tile__eyebrow !text-[10.5px] !tracking-[0.30em]">
          <span aria-hidden className="tile__star">
            ✦
          </span>
          Signature · fixed departure · {GT.style}
        </p>
        <h1 className="font-display mt-5 max-w-[14ch] text-[clamp(2.3rem,5.6vw,4rem)] leading-[1.02] font-light text-bone">
          {GT.name}
        </h1>
        <p className="mt-6 max-w-[58ch] text-[17px] leading-[1.8] text-muted">{GT.subtitle}</p>

        <dl className="mt-10 grid gap-px border border-gold bg-gold sm:grid-cols-2 lg:grid-cols-4">
          {[
            { k: "Dates", v: GT.dates },
            { k: "Duration", v: `${GT.days} days / ${GT.nights} nights` },
            { k: "Route", v: `${GT.start} → ${GT.end} · ${GT.distanceMi} mi` },
            { k: "Guides", v: "Licensed, in Fez & Marrakech" },
          ].map((f) => (
            <div key={f.k} className="bg-panel px-6 py-5">
              <dt className="mono-note">{f.k}</dt>
              <dd className="mt-2 text-[15px] leading-snug text-bone">{f.v}</dd>
            </div>
          ))}
        </dl>

        {/* The only price on the site */}
        <div className="mt-px border border-gold bg-panel-2 p-7 md:p-9">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="mono-note">Price</p>
              <p className="font-display mt-2 text-[clamp(2rem,4.5vw,3rem)] leading-none text-amber">
                ${GT.priceFrom.toLocaleString("en-US")}
              </p>
              <p className="mono-note mt-3 !normal-case !tracking-[0.06em]">{GT.priceNote}</p>
              <p className="mono-note mt-1 !text-amber">
                Quote valid until {GT.quotation.validBefore}
              </p>
            </div>
            <Link href="/contact" className="nav-cta !ml-0 !px-8 !py-4">
              Reserve a place
            </Link>
          </div>

          <div className="mt-8 border-t border-dashed border-bone/20 pt-6">
            <p className="plate-label">Notes for quotation</p>
            <ul className="mt-5 space-y-3">
              <li className="flex items-start gap-3 text-[13.5px] leading-[1.7] text-bone-dim">
                <span aria-hidden className="mt-[7px] h-[5px] w-[5px] shrink-0 rotate-45 bg-gold" />
                <span>
                  <span className="text-bone">Payment — </span>
                  {GT.quotation.payment}
                </span>
              </li>
              <li className="flex items-start gap-3 text-[13.5px] leading-[1.7] text-bone-dim">
                <span aria-hidden className="mt-[7px] h-[5px] w-[5px] shrink-0 rotate-45 bg-gold" />
                <span>
                  This offer is valid before{" "}
                  <span className="text-bone">{GT.quotation.validBefore}</span>. Prices may change
                  after this date. We recommend you book early to secure the best price.
                </span>
              </li>
              {GT.quotation.notes.map((n) => (
                <li key={n} className="flex items-start gap-3 text-[13.5px] leading-[1.7] text-muted">
                  <span aria-hidden className="mt-[7px] h-[5px] w-[5px] shrink-0 rotate-45 border border-faint" />
                  <span>{n}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* The days — a complete record */}
      <section className="mx-auto max-w-[1220px] px-6 pb-20 lg:px-12 md:pb-24">
        <h2 className="font-display mb-6 text-[clamp(1.4rem,2.8vw,2rem)] font-light text-bone">
          Day by day
        </h2>
        <Stack>
          {GRAND_DAYS.map((d, i) => (
            <Tile
              key={d.day}
              wide
              alt={i % 2 === 1}
              priority={i === 0}
              eyebrow={`Day ${String(d.day).padStart(2, "0")} · ${dateFor(d.day)}`}
              title={d.title}
              image={d.image ?? { src: GT.hero, alt: d.title }}
              placeholder
              blurb={d.body}
              lines={[
                { label: "Drive", value: d.drive, note: "unverified" },
                {
                  label: "Night",
                  value: d.overnight ? `${d.overnight.property}, ${d.overnight.city}` : "final night — departure",
                  missing: !d.overnight,
                },
                { label: "Meals", value: d.meals },
              ]}
              chips={d.highlights}
            />
          ))}
        </Stack>
      </section>

      {/* Stays */}
      <section className="border-t border-bone/[0.07] bg-abyss">
        <div className="mx-auto max-w-[1220px] px-6 py-16 lg:px-12 md:py-20">
          <h2 className="font-display mb-6 text-[clamp(1.3rem,2.6vw,1.9rem)] font-light text-bone">
            Where you sleep
          </h2>
          <div className="grid gap-px border border-gold bg-gold sm:grid-cols-2 lg:grid-cols-3">
            {GRAND_STAYS.map((s) => (
              <div key={`${s.city}-${s.property}`} className="bg-panel p-6">
                <p className="mono-note !text-amber">
                  {s.city} · {s.nights} {s.nights === 1 ? "night" : "nights"}
                </p>
                <p className="font-display mt-3 text-[1.15rem] font-light text-bone">{s.property}</p>
                <p className="mt-2 text-[13.5px] leading-[1.65] text-muted">{s.blurb}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Places */}
      {places.size > 0 && (
        <section className="mx-auto max-w-[1220px] px-6 py-14 lg:px-12 md:py-16">
          <h2 className="font-display mb-5 text-[clamp(1.3rem,2.6vw,1.9rem)] font-light text-bone">
            Places on this route
          </h2>
          <ul className="flex flex-wrap gap-2">
            {[...places.entries()].map(([id, name]) => (
              <li key={id}>
                <Link href={`/places/${id}`} className="tile__chip hover:!border-gold">
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Included / excluded */}
      <section className="mx-auto max-w-[1220px] px-6 pb-16 lg:px-12 md:pb-20">
        <div className="grid gap-px border border-gold bg-gold md:grid-cols-2">
          <div className="bg-panel p-7 md:p-9">
            <p className="plate-label">Included</p>
            <ul className="mt-6 space-y-3">
              {GRAND_INCLUDED.map((x) => (
                <li key={x} className="flex items-start gap-3 text-[14.5px] leading-[1.7] text-bone-dim">
                  <span aria-hidden className="mt-[7px] h-[5px] w-[5px] shrink-0 rotate-45 bg-gold" />
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-panel-2 p-7 md:p-9">
            <p className="plate-label !text-clay">Not included</p>
            <ul className="mt-6 space-y-3">
              {GRAND_EXCLUDED.map((x) => (
                <li key={x} className="flex items-start gap-3 text-[14.5px] leading-[1.7] text-muted">
                  <span aria-hidden className="mt-[7px] h-[5px] w-[5px] shrink-0 rotate-45 border border-faint" />
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Practical + FAQ */}
      <section className="border-t border-bone/[0.07] bg-abyss">
        <div className="mx-auto max-w-[1220px] px-6 py-16 lg:px-12 md:py-20">
          <div className="grid gap-14 lg:grid-cols-2">
            <div>
              <h2 className="font-display mb-6 text-[clamp(1.3rem,2.6vw,1.9rem)] font-light text-bone">
                Practical
              </h2>
              <dl className="divide-y divide-bone/10 border-y border-bone/10">
                {GRAND_PRACTICAL.map((p) => (
                  <div key={p.label} className="flex flex-wrap gap-x-8 gap-y-1 py-4">
                    <dt className="mono-note w-[12ch] shrink-0">{p.label}</dt>
                    <dd className="flex-1 text-[14.5px] leading-[1.7] text-muted">{p.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mono-note mt-6 !normal-case !tracking-[0.06em] text-faint">
                Best seasons — {GT.bestSeasons}. {GT.seasonsCopy}
              </p>
            </div>

            <div>
              <h2 className="font-display mb-6 text-[clamp(1.3rem,2.6vw,1.9rem)] font-light text-bone">
                Questions
              </h2>
              <dl className="divide-y divide-bone/10 border-y border-bone/10">
                {GRAND_FAQ.map((f) => (
                  <div key={f.q} className="py-5">
                    <dt className="font-display text-[1.05rem] font-light text-bone">{f.q}</dt>
                    <dd className="mt-2 text-[14.5px] leading-[1.75] text-muted">{f.a}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Close */}
      <section className="mx-auto max-w-[1220px] px-6 py-20 lg:px-12 md:py-24">
        <Wall>
          <Tile
            wide
            eyebrow="Reserve"
            title="Twelve days, one driver, a fixed price"
            href="/contact"
            image={{ src: GT.hero, alt: GT.name }}
            placeholder
            lines={[
              { label: "Departs", value: GT.dates },
              { label: "Deposit", value: "30% by bank transfer" },
            ]}
            footLeft="Reply within 24 hours"
            price={`$${GT.priceFrom.toLocaleString("en-US")} per person · final`}
          />
          <Tile
            alt
            eyebrow="Not these dates?"
            title="Build the same route privately"
            href="/customize"
            image={{ src: "/generated/gt-erg-chebbi.jpg", alt: "Erg Chebbi at dusk" }}
            placeholder
            blurb="The Grand Traverse runs to a fixed departure. The same route can be built privately on your own dates and quoted to your group."
            footLeft="Quote on enquiry"
          />
          <Tile
            eyebrow="Regions crossed"
            title="Coast, imperial cities, Sahara & Atlas"
            href="/places"
            image={{ src: "/generated/gt-todgha.jpg", alt: "The Todra Gorge" }}
            placeholder
            blurb={Object.values(REGIONS).join(" · ")}
            footLeft="See every place"
          />
        </Wall>
      </section>
    </main>
  );
}
