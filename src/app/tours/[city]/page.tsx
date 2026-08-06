import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pair, Plane, Eyebrow, PlaneTitle, Blurb, Ledger } from "@/components/plane/Plane";
import { CITY_META, CITY_IDS, TOURS_BY_CITY, type CityId } from "@/data/tours";
import { regionsByTrip } from "@/lib/catalogue";
import { REGIONS } from "@/data/places";
import { SITE_URL } from "@/data/site";

export function generateStaticParams() {
  return CITY_IDS.map((city) => ({ city }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city } = await params;
  const meta = CITY_META[city as CityId];
  if (!meta) return {};
  return {
    title: `Tours from ${meta.name}`,
    description: meta.intro,
    alternates: { canonical: `/tours/${city}` },
  };
}

export default async function CityPage({ params }: { params: Promise<{ city: string }> }) {
  const { city } = await params;
  const meta = CITY_META[city as CityId];
  if (!meta) notFound();

  const tours = TOURS_BY_CITY(city as CityId);
  const byTrip = regionsByTrip();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Tours from ${meta.name}`,
    numberOfItems: tours.length,
    itemListElement: tours.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.title,
      url: `${SITE_URL}/tours/${t.city}/${t.id}`,
    })),
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="pair">
        <Plane>
          <Eyebrow>
            <Link href="/tours" className="plane__link">
              Itineraries
            </Link>
            <span style={{ opacity: 0.6 }}>/ {meta.epithet}</span>
          </Eyebrow>
          <PlaneTitle as="h1">Tours from {meta.name}</PlaneTitle>
          <Blurb>{meta.intro}</Blurb>
          <Ledger
            entries={[
              { label: "Itineraries", value: `${tours.length}` },
              {
                label: "Lengths",
                value: `${Math.min(...tours.map((t) => t.days))}–${Math.max(...tours.map((t) => t.days))} days`,
              },
              { label: "Price", value: "Quote on enquiry" },
            ]}
          />
        </Plane>
      </div>

      {tours.map((t, i) => (
        <Pair
          key={t.id}
          alt={i % 2 === 1}
          priority={i === 0}
          eyebrow={`${t.days} days / ${t.nights} nights`}
          title={t.title}
          href={`/tours/${t.city}/${t.id}`}
          blurb={t.tagline}
          ledger={[
            { label: "Route", value: `${t.start} → ${t.end}` },
            {
              label: "Crosses",
              value: [...(byTrip.get(t.id) ?? [])].map((r) => REGIONS[r].replace(/^The /, "")).join(" · ") || "—",
            },
            { label: "Price", value: "Quote on enquiry" },
          ]}
          image={{ src: t.image, alt: t.title }}
          caption={`${t.days} days from ${meta.name}`}
          action="See the day-by-day"
        />
      ))}

      <Plane alt>
        <Eyebrow>Landing somewhere else?</Eyebrow>
        <PlaneTitle as="h2">The other departure cities</PlaneTitle>
        <Ledger
          entries={CITY_IDS.filter((c) => c !== city).map((c) => ({
            label: CITY_META[c].name,
            value: `${TOURS_BY_CITY(c).length} itineraries`,
          }))}
        />
        <p className="rise" style={{ display: "flex", flexWrap: "wrap", gap: "14px" }}>
          {CITY_IDS.filter((c) => c !== city).map((c) => (
            <Link key={c} href={`/tours/${c}`} className="plane__cta">
              From {CITY_META[c].name}
            </Link>
          ))}
        </p>
      </Plane>
    </main>
  );
}
