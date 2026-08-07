import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Plane, Eyebrow, PlaneTitle, Blurb, Ledger } from "@/components/plane/Plane";
import { JOURNAL, JOURNAL_BY_SLUG } from "@/data/journal";
import { PLACES_BY_ID } from "@/data/places";
import { TOURS, CITY_META } from "@/data/tours";
import { SITE_URL, BRAND } from "@/data/site";

export function generateStaticParams() {
  return JOURNAL.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const e = JOURNAL_BY_SLUG[slug];
  if (!e) return {};
  return {
    title: e.title,
    description: e.standfirst,
    alternates: { canonical: `/journal/${e.slug}` },
    openGraph: {
      type: "article",
      title: `${e.title} — Moroccan Mirage`,
      description: e.standfirst,
      publishedTime: e.published,
      images: [{ url: e.hero.src, alt: e.hero.alt }],
    },
  };
}

export default async function JournalEntryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const e = JOURNAL_BY_SLUG[slug];
  if (!e) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: e.title,
    description: e.standfirst,
    datePublished: e.published,
    dateModified: e.published,
    url: `${SITE_URL}/journal/${e.slug}`,
    image: `${SITE_URL}${e.hero.src}`,
    author: { "@type": "Organization", name: BRAND.name, url: SITE_URL },
    publisher: { "@type": "Organization", name: BRAND.name, url: SITE_URL },
    mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}/journal/${e.slug}` },
    about: e.places.map((id) => PLACES_BY_ID[id]?.name).filter(Boolean),
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="pair">
        <Plane>
          <Eyebrow>
            <Link href="/journal" className="plane__link">
              Journal
            </Link>
            <span style={{ opacity: 0.6 }}>/ {e.publishedLabel}</span>
          </Eyebrow>
          <PlaneTitle as="h1">{e.title}</PlaneTitle>
          <Blurb>{e.standfirst}</Blurb>
          <Ledger
            entries={[
              { label: "Published", value: e.publishedLabel },
              { label: "Reading time", value: `${e.readingMinutes} minutes` },
              { label: "Places", value: e.tags.slice(1).join(" · ") },
            ]}
          />
        </Plane>
      </div>

      <Plane>
        <div className="article">
          {e.blocks.map((b, i) => {
            if (b.kind === "para") {
              return (
                <p key={i} className="article__p rise">
                  {b.text}
                </p>
              );
            }
            if (b.kind === "heading") {
              return (
                <h2 key={i} className="plane__sub rise" style={{ marginTop: "0.4em" }}>
                  {b.text}
                </h2>
              );
            }
            if (b.kind === "confirmed") {
              return (
                <div key={i} className="claim claim--yes rise">
                  <p className="claim__h">Confirmed — {b.title}</p>
                  <dl className="claim__rows">
                    {b.rows.map((r) => (
                      <div key={r.label}>
                        <dt>{r.label}</dt>
                        <dd>{r.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              );
            }
            if (b.kind === "reported") {
              return (
                <div key={i} className="claim claim--maybe rise">
                  <p className="claim__h">Reported, not confirmed — {b.title}</p>
                  <p className="claim__note">{b.note}</p>
                  <dl className="claim__rows">
                    {b.rows.map((r) => (
                      <div key={r.label}>
                        <dt>{r.label}</dt>
                        <dd>{r.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              );
            }
            if (b.kind === "trips") {
              const trips = b.ids
                .map((id) => TOURS.find((t) => t.id === id))
                .filter((t): t is (typeof TOURS)[number] => Boolean(t));
              return (
                <div key={i} className="claim rise">
                  <p className="claim__h">{b.title}</p>
                  <p className="claim__note">{b.note}</p>
                  <ul className="listing" style={{ borderTop: "1px solid var(--bone-line)" }}>
                    {trips.map((t) => (
                      <li key={t.id} style={{ borderBottom: "1px solid var(--bone-line)" }}>
                        <Link href={`/tours/${t.city}/${t.id}`} className="trip-row">
                          <span className="trip-row__d">
                            {t.days}D / {t.nights}N
                          </span>
                          <span className="trip-row__t">{t.title}</span>
                          <span className="trip-row__m">from {CITY_META[t.city].name}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            }
            return (
              <figure key={i} className="journal-fig rise">
                <Image
                  src={b.src}
                  alt={b.alt}
                  width={b.width}
                  height={b.height}
                  sizes="(min-width: 900px) 68vw, 88vw"
                  priority={i === 0}
                />
                <figcaption className="journal-fig__cap">
                  <span>{b.caption}</span>
                  {b.credit && <span className="journal-fig__credit">© {b.credit}</span>}
                </figcaption>
              </figure>
            );
          })}
        </div>
      </Plane>

      <Plane alt>
        <Eyebrow>Go there</Eyebrow>
        <PlaneTitle as="h2">The places in this piece</PlaneTitle>
        <p className="rise" style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
          {e.places.map((id) => {
            const p = PLACES_BY_ID[id];
            return p ? (
              <Link key={id} href={`/places/${id}`} className="filter-chip">
                {p.name}
              </Link>
            ) : null;
          })}
        </p>
        <p className="rise" style={{ display: "flex", flexWrap: "wrap", gap: "14px" }}>
          <Link href="/tours" className="plane__cta">
            Every itinerary
          </Link>
          <Link href="/customize" className="plane__cta">
            Build this route
          </Link>
        </p>
      </Plane>
    </main>
  );
}
