import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Tile from "@/components/wall/Tile";
import { Wall, Stack } from "@/components/wall/Wall";
import { TOURS, CITY_META, INCLUDED, EXCLUDED, type CityId } from "@/data/tours";
import { enrichDay } from "@/data/itinerary-scenes";
import { placesInDay, REGIONS, type RegionId } from "@/data/places";
import { SITE_URL } from "@/data/site";

export function generateStaticParams() {
  return TOURS.map((t) => ({ city: t.city, tourId: t.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string; tourId: string }>;
}): Promise<Metadata> {
  const { tourId } = await params;
  const tour = TOURS.find((t) => t.id === tourId);
  if (!tour) return {};
  return {
    title: tour.title,
    description: tour.summary,
    alternates: { canonical: `/tours/${tour.city}/${tour.id}` },
    openGraph: {
      title: `${tour.title} — Moroccan Mirage`,
      description: tour.tagline,
      images: [{ url: tour.hero, alt: tour.title }],
    },
  };
}

/**
 * An itinerary is read in sequence, so the days are a stack of wide tiles rather
 * than a grid — a grid is for scanning. Same tile component, wide variant, day order.
 *
 * No price anywhere: only the Grand Traverse has one. Absence of a price is the
 * normal condition here, not a gap, so it is never drawn as a missing value.
 */
export default async function TourPage({
  params,
}: {
  params: Promise<{ city: string; tourId: string }>;
}) {
  const { tourId } = await params;
  const tour = TOURS.find((t) => t.id === tourId);
  if (!tour) notFound();

  const city = CITY_META[tour.city as CityId];
  const days = tour.itinerary.map(enrichDay);

  // Regions and places this route crosses — derived from the days, not tagged by hand.
  const regions = new Set<RegionId>();
  const places = new Map<string, string>();
  for (const d of days) {
    for (const p of placesInDay(d.title, undefined, d.highlights)) {
      regions.add(p.region);
      places.set(p.id, p.name);
    }
  }

  const related = TOURS.filter((t) => t.city === tour.city && t.id !== tour.id).slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: tour.title,
    description: tour.summary,
    url: `${SITE_URL}/tours/${tour.city}/${tour.id}`,
    itinerary: {
      "@type": "ItemList",
      numberOfItems: days.length,
      itemListElement: days.map((d) => ({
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
          <span className="text-faint"> / </span>
          <Link href={`/tours/${tour.city}`} className="hover:text-gold">
            From {city.name}
          </Link>
        </nav>

        <p className="tile__eyebrow !text-[10.5px] !tracking-[0.30em]">
          <span aria-hidden className="tile__star">
            ✦
          </span>
          Departing {city.name}
        </p>
        <h1 className="font-display mt-5 max-w-[20ch] text-[clamp(2.1rem,5vw,3.5rem)] leading-[1.05] font-light text-bone">
          {tour.title}
        </h1>
        <p className="mt-6 max-w-[56ch] text-[16px] leading-[1.8] text-muted">{tour.tagline}</p>

        <dl className="mt-10 grid gap-px border border-gold bg-gold sm:grid-cols-2 lg:grid-cols-4">
          {[
            { k: "Duration", v: `${tour.days} days / ${tour.nights} nights` },
            { k: "Route", v: `${tour.start} → ${tour.end}` },
            {
              k: "Crosses",
              v: [...regions].map((r) => REGIONS[r].replace(/^The /, "")).join(" · ") || "—",
            },
            { k: "Price", v: "Quote on enquiry" },
          ].map((f) => (
            <div key={f.k} className="bg-panel px-6 py-5">
              <dt className="mono-note">{f.k}</dt>
              <dd className="mt-2 text-[15px] leading-snug text-bone">{f.v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 flex flex-wrap items-center gap-5">
          <Link href="/contact" className="nav-cta !ml-0 !px-7 !py-4">
            Request a quote
          </Link>
          <p className="mono-note !normal-case !tracking-[0.06em] text-faint">
            Private departure on your dates — we reply within 24 hours.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1220px] px-6 pb-20 lg:px-12 md:pb-24">
        <h2 className="font-display mb-6 text-[clamp(1.4rem,2.8vw,2rem)] font-light text-bone">
          Day by day
        </h2>
        <Stack>
          {days.map((d, i) => (
            <Tile
              key={d.day}
              wide
              alt={i % 2 === 1}
              priority={i === 0}
              eyebrow={`Day ${String(d.day).padStart(2, "0")}`}
              title={d.title}
              image={d.image!}
              placeholder
              blurb={d.description}
              lines={[
                { label: "Drive", value: d.drive ?? "—", note: "unverified" },
                { label: "Night", value: "not supplied", missing: true },
              ]}
              chips={d.highlights}
            />
          ))}
        </Stack>
        <p className="mono-note mt-5 !normal-case !tracking-[0.06em] text-faint">
          Drive figures are good-faith route approximations and are being verified against measured
          door-to-door times. Accommodation for this itinerary has not yet been published.
        </p>
      </section>

      {places.size > 0 && (
        <section className="border-t border-bone/[0.07] bg-abyss">
          <div className="mx-auto max-w-[1220px] px-6 py-16 lg:px-12 md:py-20">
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
          </div>
        </section>
      )}

      <section className="mx-auto max-w-[1220px] px-6 py-16 lg:px-12 md:py-20">
        <div className="grid gap-px border border-gold bg-gold md:grid-cols-2">
          <div className="bg-panel p-7 md:p-9">
            <p className="plate-label">Included</p>
            <ul className="mt-6 space-y-3">
              {INCLUDED.map((x) => (
                <li
                  key={x}
                  className="flex items-start gap-3 text-[14.5px] leading-[1.7] text-bone-dim"
                >
                  <span aria-hidden className="mt-[7px] h-[5px] w-[5px] shrink-0 rotate-45 bg-gold" />
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-panel-2 p-7 md:p-9">
            <p className="plate-label !text-clay">Not included</p>
            <ul className="mt-6 space-y-3">
              {EXCLUDED.map((x) => (
                <li
                  key={x}
                  className="flex items-start gap-3 text-[14.5px] leading-[1.7] text-muted"
                >
                  <span
                    aria-hidden
                    className="mt-[7px] h-[5px] w-[5px] shrink-0 rotate-45 border border-faint"
                  />
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="awaiting mt-6">
          <span className="awaiting__l">Awaiting client — per-itinerary inclusions</span>
          <p>
            This list is currently shared across all {TOURS.length} city itineraries, so it can
            promise things this particular route does not do. Per-tour inclusions and exclusions
            are the next data we need.
          </p>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-bone/[0.07] bg-abyss">
          <div className="mx-auto max-w-[1220px] px-6 py-16 lg:px-12 md:py-20">
            <h2 className="font-display mb-6 text-[clamp(1.3rem,2.6vw,1.9rem)] font-light text-bone">
              Other departures from {city.name}
            </h2>
            <Wall>
              {related.map((t, i) => (
                <Tile
                  key={t.id}
                  alt={i % 4 === 1 || i % 4 === 2}
                  eyebrow={`${t.days} days / ${t.nights} nights`}
                  title={t.title}
                  href={`/tours/${t.city}/${t.id}`}
                  image={{ src: t.image, alt: t.title }}
                  blurb={t.tagline}
                  footLeft={`${t.start} → ${t.end}`}
                />
              ))}
            </Wall>
          </div>
        </section>
      )}
    </main>
  );
}
