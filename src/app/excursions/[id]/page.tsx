import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Tile from "@/components/wall/Tile";
import { Wall } from "@/components/wall/Wall";
import { EXCURSIONS } from "@/data/excursions";
import { PLACES_BY_ID } from "@/data/places";
import { SITE_URL } from "@/data/site";

export function generateStaticParams() {
  return EXCURSIONS.map((e) => ({ id: e.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const ex = EXCURSIONS.find((e) => e.id === id);
  if (!ex) return {};
  return {
    title: ex.title,
    description: ex.blurb,
    alternates: { canonical: `/excursions/${ex.id}` },
    openGraph: { title: `${ex.title} — Moroccan Mirage`, description: ex.blurb, images: [{ url: ex.image }] },
  };
}

export default async function ExcursionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ex = EXCURSIONS.find((e) => e.id === id);
  if (!ex) notFound();

  const place = PLACES_BY_ID[ex.id];
  const others = EXCURSIONS.filter((e) => e.id !== ex.id).slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: ex.title,
    description: ex.blurb,
    url: `${SITE_URL}/excursions/${ex.id}`,
    provider: { "@type": "TravelAgency", name: "Moroccan Mirage", url: SITE_URL },
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="mx-auto max-w-[1220px] px-6 pt-28 pb-14 lg:px-12 md:pt-36">
        <nav className="mono-note mb-7">
          <Link href="/excursions" className="hover:text-gold">
            Day trips
          </Link>
          <span className="text-faint"> / {ex.location}</span>
        </nav>

        <div className="grid gap-10 md:grid-cols-[1.05fr_1fr] md:items-end">
          <div>
            <p className="tile__eyebrow !text-[10.5px] !tracking-[0.30em]">
              <span aria-hidden className="tile__star">
                ✦
              </span>
              {ex.duration}
            </p>
            <h1 className="font-display mt-5 text-[clamp(2rem,4.8vw,3.4rem)] leading-[1.04] font-light text-bone">
              {ex.title}
            </h1>
            <p className="mt-6 max-w-[52ch] text-[16px] leading-[1.8] text-muted">{ex.blurb}</p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link href="/contact" className="nav-cta !ml-0 !px-7 !py-4">
                Request a quote
              </Link>
              <p className="mono-note !normal-case !tracking-[0.06em] text-faint">
                Private departure — we reply within 24 hours.
              </p>
            </div>
          </div>

          <figure className="relative aspect-[2/1] w-full overflow-hidden">
            <div className="relative h-full w-full" style={{ clipPath: "url(#mm-arch-wide)" }}>
              <Image
                src={ex.image}
                alt={ex.title}
                fill
                sizes="(min-width: 768px) 48vw, 92vw"
                className="object-cover"
                priority
              />
            </div>
          </figure>
        </div>
      </section>

      <section className="border-t border-bone/[0.07] bg-abyss">
        <div className="mx-auto max-w-[1220px] px-6 py-16 lg:px-12 md:py-20">
          <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <h2 className="font-display text-[clamp(1.3rem,2.6vw,1.9rem)] font-light text-bone">
                The day
              </h2>
              <p className="mt-5 max-w-[58ch] text-[15.5px] leading-[1.85] text-muted">{ex.program}</p>
            </div>
            <div>
              <p className="plate-label mb-5">Highlights</p>
              <ul className="space-y-3">
                {ex.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-3 text-[14.5px] leading-[1.7] text-bone-dim">
                    <span aria-hidden className="mt-[7px] h-[5px] w-[5px] shrink-0 rotate-45 bg-gold" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              <dl className="mt-8 divide-y divide-bone/10 border-y border-bone/10">
                {[
                  { k: "Duration", v: ex.duration },
                  { k: "Departs", v: "Your accommodation" },
                  { k: "Vehicle", v: "Private, air-conditioned" },
                  { k: "Price", v: "Quote on enquiry" },
                ].map((r) => (
                  <div key={r.k} className="flex justify-between gap-6 py-3">
                    <dt className="mono-note">{r.k}</dt>
                    <dd className="text-[14px] text-bone">{r.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {place && (
        <section className="mx-auto max-w-[1220px] px-6 py-14 lg:px-12 md:py-16">
          <p className="mono-note">
            More about this place —{" "}
            <Link href={`/places/${place.id}`} className="!text-gold underline underline-offset-4">
              {place.name} →
            </Link>
          </p>
        </section>
      )}

      <section className="border-t border-bone/[0.07] bg-abyss">
        <div className="mx-auto max-w-[1220px] px-6 py-16 lg:px-12 md:py-20">
          <h2 className="font-display mb-6 text-[clamp(1.3rem,2.6vw,1.9rem)] font-light text-bone">
            Other day trips
          </h2>
          <Wall>
            {others.map((e, i) => (
              <Tile
                key={e.id}
                alt={i % 4 === 1 || i % 4 === 2}
                eyebrow={e.location}
                title={e.title}
                href={`/excursions/${e.id}`}
                image={{ src: e.image, alt: e.title }}
                blurb={e.blurb}
                footLeft={e.duration}
              />
            ))}
          </Wall>
        </div>
      </section>
    </main>
  );
}
