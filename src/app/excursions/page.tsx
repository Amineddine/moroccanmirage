import type { Metadata } from "next";
import Link from "next/link";
import { Plane, Eyebrow, PlaneTitle, Blurb } from "@/components/plane/Plane";
import Card from "@/components/plane/Card";
import { EXCURSIONS } from "@/data/excursions";
import { SITE_URL } from "@/data/site";

export const metadata: Metadata = {
  title: "Morocco day trips",
  description:
    "Seven private day trips from Marrakech and the other cities — the High Atlas mountains, the stony desert, the waterfalls and the blue town, each one back by evening.",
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
          {EXCURSIONS.length} single days out, private and chauffeured, each one back the same
          evening. Good on their own, and good for the day either side of a longer trip.
        </Blurb>
      </Plane>

      <ul className="card-grid card-grid--3 listing">
        {EXCURSIONS.map((e, i) => (
          <li key={e.id}>
            <Card
              href={`/excursions/${e.id}`}
              image={{ src: e.image, alt: e.title }}
              eyebrow={`${e.location} · ${e.duration}`}
              title={e.title}
              note={e.blurb}
              meta="Priced for your group"
              priority={i < 3}
            />
          </li>
        ))}
      </ul>

      <Plane alt>
        <Eyebrow>Prefer several days?</Eyebrow>
        <PlaneTitle as="h2">The full itineraries</PlaneTitle>
        <Blurb>
          Twenty-three multi-day routes run the length of the country, from three days to fifteen.
        </Blurb>
        <p className="rise cta-row">
          <Link href="/tours" className="plane__cta">
            Every itinerary
          </Link>
        </p>
      </Plane>
    </main>
  );
}
