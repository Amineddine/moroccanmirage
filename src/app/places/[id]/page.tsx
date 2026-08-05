import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Tile from "@/components/wall/Tile";
import { Wall } from "@/components/wall/Wall";
import { PLACES, PLACES_BY_ID, REGIONS } from "@/data/places";
import {
  placesByReach,
  tripsForPlace,
  grandTraverseIncludes,
  CITY_META,
  GRAND_TRAVERSE,
} from "@/lib/catalogue";
import { SITE_URL } from "@/data/site";

export function generateStaticParams() {
  return PLACES.map((p) => ({ id: p.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const place = PLACES_BY_ID[id];
  if (!place) return {};
  return {
    title: place.name,
    description: place.blurb,
    alternates: { canonical: `/places/${place.id}` },
    openGraph: {
      title: `${place.name} — Moroccan Mirage`,
      description: place.blurb,
      images: [{ url: place.image.src, alt: place.image.alt }],
    },
  };
}

/**
 * The place → itineraries inversion. This is the page that turns a browse into a
 * shortlist, and it exists only because tiles are keyed to places rather than tours.
 * It is also the strongest SEO surface on the site: people search "Erg Chebbi tour",
 * not "Moroccan Mirage".
 */
export default async function PlacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const place = PLACES_BY_ID[id];
  if (!place) notFound();

  const reach = placesByReach().find((p) => p.id === id)!;
  const trips = tripsForPlace(id);
  const onSignature = grandTraverseIncludes(id);
  const neighbours = placesByReach()
    .filter((p) => p.region === place.region && p.id !== id)
    .slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristAttraction",
    name: place.name,
    description: place.blurb,
    url: `${SITE_URL}/places/${place.id}`,
    image: `${SITE_URL}${place.image.src}`,
    address: { "@type": "PostalAddress", addressCountry: "MA" },
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="mx-auto max-w-[1220px] px-6 pt-28 pb-14 lg:px-12 md:pt-36">
        <nav className="mono-note mb-7">
          <Link href="/places" className="hover:text-gold">
            Places
          </Link>
          <span className="text-faint"> / {REGIONS[place.region]}</span>
        </nav>

        <div className="grid gap-10 md:grid-cols-[1.05fr_1fr] md:items-end">
          <div>
            <p className="tile__eyebrow !text-[10.5px] !tracking-[0.30em]">
              <span aria-hidden className="tile__star">
                ✦
              </span>
              {REGIONS[place.region]}
            </p>
            <h1 className="font-display mt-5 text-[clamp(2.2rem,5.4vw,3.8rem)] leading-[1.03] font-light text-bone">
              {place.name}
            </h1>
            <p className="mt-6 max-w-[52ch] text-[16px] leading-[1.8] text-muted">{place.blurb}</p>
            <p className="mono-note mt-7">
              {place.dayTrip
                ? "Single-day escape"
                : `Included in ${reach.trips} of ${trips.length + 1} itineraries`}
            </p>
          </div>

          <figure className="relative aspect-[2/1] w-full overflow-hidden">
            <div className="relative h-full w-full" style={{ clipPath: "url(#mm-arch-wide)" }}>
              <Image
                src={place.image.src}
                alt={place.image.alt}
                fill
                sizes="(min-width: 768px) 48vw, 92vw"
                className="object-cover"
                priority
              />
              {place.placeholder && <span className="tile__flag">Placeholder</span>}
            </div>
          </figure>
        </div>
      </section>

      {/* The inversion — which trips reach here */}
      <section className="border-t border-bone/[0.07] bg-abyss">
        <div className="mx-auto max-w-[1220px] px-6 py-20 lg:px-12 md:py-24">
          <h2 className="font-display text-[clamp(1.4rem,2.8vw,2.1rem)] font-light text-bone">
            {trips.length + (onSignature ? 1 : 0)} itineraries include {place.name}
          </h2>

          {onSignature && (
            <div className="mt-8">
              <Wall>
                <Tile
                  wide
                  eyebrow="Signature · fixed departure"
                  title={GRAND_TRAVERSE.name}
                  href="/tours/the-grand-traverse"
                  image={{ src: GRAND_TRAVERSE.hero, alt: "The Grand Traverse" }}
                  placeholder
                  lines={[{ label: "Departs", value: GRAND_TRAVERSE.dates }]}
                  footLeft={`${GRAND_TRAVERSE.days} days`}
                  price={`$${GRAND_TRAVERSE.priceFrom.toLocaleString("en-US")} · final`}
                />
              </Wall>
            </div>
          )}

          {trips.length > 0 && (
            <ul className="mt-8 divide-y divide-bone/10 border-y border-bone/10">
              {trips.map((t) => (
                <li key={t.id}>
                  <Link
                    href={`/tours/${t.city}/${t.id}`}
                    className="group flex flex-wrap items-baseline gap-x-8 gap-y-2 py-5 transition-colors hover:bg-panel/60"
                  >
                    <span className="mono-note w-[7ch] shrink-0 !text-amber">
                      {t.days}D/{t.nights}N
                    </span>
                    <span className="font-display flex-1 text-[1.1rem] font-light text-bone group-hover:text-amber md:text-[1.25rem]">
                      {t.title}
                    </span>
                    <span className="mono-note">from {CITY_META[t.city].name}</span>
                    <span className="mono-note !text-faint">Quote on inquiry</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {trips.length === 0 && !onSignature && (
            <p className="mt-6 max-w-[52ch] text-[15px] leading-[1.8] text-muted">
              {place.name} is a single-day escape rather than a stop on a multi-day route.{" "}
              <Link href="/excursions" className="text-gold underline underline-offset-4">
                See the day trips →
              </Link>
            </p>
          )}
        </div>
      </section>

      {/* Neighbours on the same routes */}
      {neighbours.length > 0 && (
        <section className="mx-auto max-w-[1220px] px-6 py-20 lg:px-12 md:py-24">
          <h2 className="font-display mb-6 text-[clamp(1.3rem,2.6vw,1.9rem)] font-light text-bone">
            Nearby in {REGIONS[place.region]}
          </h2>
          <Wall>
            {neighbours.map((p, i) => (
              <Tile
                key={p.id}
                alt={i % 4 === 1 || i % 4 === 2}
                eyebrow={REGIONS[p.region]}
                title={p.name}
                href={`/places/${p.id}`}
                image={p.image}
                placeholder={p.placeholder}
                blurb={p.blurb}
                footLeft={p.dayTrip ? "Day trip" : `In ${p.trips} itineraries`}
              />
            ))}
          </Wall>
        </section>
      )}
    </main>
  );
}
