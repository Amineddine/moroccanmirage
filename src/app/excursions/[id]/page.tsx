import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pair, Plane, Eyebrow, PlaneTitle, Blurb, Ledger, Opening } from "@/components/plane/Plane";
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
  const others = EXCURSIONS.filter((e) => e.id !== ex.id).slice(0, 2);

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

      <div className="pair">
        <Plane>
          <Eyebrow>
            <Link href="/excursions" className="plane__link">
              Day trips
            </Link>
            <span style={{ opacity: 0.6 }}>/ {ex.duration}</span>
          </Eyebrow>
          <PlaneTitle as="h1">{ex.title}</PlaneTitle>
          <Blurb>{ex.blurb}</Blurb>
          <Ledger
            entries={[
              { label: "Duration", value: ex.duration },
              { label: "Departs", value: "Your accommodation" },
              { label: "Vehicle", value: "Private, air-conditioned" },
              { label: "Price", value: "Quote on enquiry" },
            ]}
          />
          <p className="rise">
            <Link href="/contact" className="plane__cta">
              Request a quote
            </Link>
          </p>
        </Plane>
        <Opening src={ex.hero} alt={ex.title} caption={ex.location} placeholder priority />
      </div>

      <Plane alt>
        <Eyebrow>The day</Eyebrow>
        <PlaneTitle as="h2">What happens</PlaneTitle>
        <Blurb>{ex.program}</Blurb>
        <ul className="spec rise">
          {ex.highlights.map((h) => (
            <li key={h} className="spec__in">{h}</li>
          ))}
        </ul>
        {place && (
          <p className="rise">
            <Link href={`/places/${place.id}`} className="plane__cta">
              More about {place.name}
            </Link>
          </p>
        )}
      </Plane>

      {others.map((e, i) => (
        <Pair
          key={e.id}
          alt={i % 2 === 0}
          eyebrow={`Also a day trip · ${e.duration}`}
          title={e.title}
          href={`/excursions/${e.id}`}
          blurb={e.blurb}
          ledger={[{ label: "Duration", value: e.duration }]}
          image={{ src: e.image, alt: e.title }}
          caption={e.location}
          action="See the day"
        />
      ))}
    </main>
  );
}
