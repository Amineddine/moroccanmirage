import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Plane, Eyebrow, PlaneTitle, Blurb, Ledger, Opening, isGenerated } from "@/components/plane/Plane";
import Card from "@/components/plane/Card";
import { EXCURSIONS } from "@/data/excursions";
import { PLACES_BY_ID } from "@/data/places";
import { SITE_URL } from "@/data/site";
import { imperial } from "@/data/plain";
import { Words } from "@/components/plain/Plain";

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
  const others = EXCURSIONS.filter((e) => e.id !== ex.id).slice(0, 3);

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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="it-head">
        <Plane>
          <Eyebrow>
            <Link href="/excursions" className="plane__link">
              Day trips
            </Link>
            <span className="eyebrow__sep">/ {ex.duration}</span>
          </Eyebrow>
          <PlaneTitle as="h1">{ex.title}</PlaneTitle>
          <Blurb>{ex.blurb}</Blurb>
          <Ledger
            entries={[
              { label: "How long", value: ex.duration },
              { label: "Pick-up", value: "Your hotel or riad" },
              { label: "Vehicle", value: "Private, air-conditioned" },
              { label: "Price", value: "Priced for your group" },
            ]}
          />
          <p className="rise cta-row">
            <Link href="/contact" className="plane__cta">
              Request a quote
            </Link>
          </p>
        </Plane>
        <Opening src={ex.hero} alt={ex.title} caption={ex.location} flag={isGenerated(ex.hero)} priority />
      </header>

      <Plane alt>
        <Eyebrow>The day</Eyebrow>
        <PlaneTitle as="h2">What happens</PlaneTitle>
        <Blurb>{imperial(ex.program)}</Blurb>
        <ul className="spec rise">
          {ex.highlights.map((h) => (
            <li key={h} className="spec__in">{h}</li>
          ))}
        </ul>
        <Words from={[ex.program, ex.blurb, ...ex.highlights]} />
        {place && (
          <p className="rise cta-row">
            <Link href={`/places/${place.id}`} className="plane__cta">
              More about {place.name}
            </Link>
          </p>
        )}
      </Plane>

      <section className="more">
        <Plane>
          <Eyebrow>Also a day trip</Eyebrow>
        </Plane>
        <ul className="card-grid card-grid--3 listing">
          {others.map((e) => (
            <li key={e.id}>
              <Card
                href={`/excursions/${e.id}`}
                image={{ src: e.image, alt: e.title }}
                eyebrow={e.duration}
                title={e.title}
                note={e.blurb}
              />
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
