import type { Metadata } from "next";
import Link from "next/link";
import { Pair, Plane, Eyebrow, PlaneTitle, Blurb } from "@/components/plane/Plane";
import { EXCURSIONS } from "@/data/excursions";
import { SITE_URL } from "@/data/site";

export const metadata: Metadata = {
  title: "Day trips",
  description:
    "Seven single-day escapes — the High Atlas, the stone desert, the waterfalls and the blue city, each back the same evening.",
  alternates: { canonical: "/excursions" },
};

export default function ExcursionsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Day trips",
    numberOfItems: EXCURSIONS.length,
    itemListElement: EXCURSIONS.map((e, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: e.title,
      url: `${SITE_URL}/excursions/${e.id}`,
    })),
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Plane>
        <Eyebrow>Out and back the same day</Eyebrow>
        <PlaneTitle as="h1">Day trips</PlaneTitle>
        <Blurb>
          {EXCURSIONS.length} single-day escapes, private and chauffeured. Useful on their own, and
          useful for filling the day either side of a longer route.
        </Blurb>
      </Plane>

      {EXCURSIONS.map((e, i) => (
        <Pair
          key={e.id}
          alt={i % 2 === 1}
          priority={i === 0}
          eyebrow={`${e.location} · ${e.duration}`}
          title={e.title}
          href={`/excursions/${e.id}`}
          blurb={e.blurb}
          ledger={[
            { label: "Duration", value: e.duration },
            { label: "Departs", value: "Your accommodation" },
            { label: "Price", value: "Quote on enquiry" },
          ]}
          image={{ src: e.image, alt: e.title }}
          caption={e.location}
          action="See the day"
        />
      ))}

      <Plane alt>
        <Eyebrow>Prefer several days?</Eyebrow>
        <PlaneTitle as="h2">The full itineraries</PlaneTitle>
        <Blurb>
          Twenty-three multi-day routes run the length of the country, from three days to fifteen.
        </Blurb>
        <p className="rise">
          <Link href="/tours" className="plane__cta">
            Every itinerary
          </Link>
        </p>
      </Plane>
    </main>
  );
}
