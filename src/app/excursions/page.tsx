import type { Metadata } from "next";
import Link from "next/link";
import Tile from "@/components/wall/Tile";
import { Wall } from "@/components/wall/Wall";
import { EXCURSIONS } from "@/data/excursions";
import { SITE_URL } from "@/data/site";

export const metadata: Metadata = {
  title: "Day trips",
  description:
    "Seven single-day escapes from Marrakech and the north — the High Atlas, the stone desert, the waterfalls and the blue city, each back the same evening.",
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
    <main className="mx-auto max-w-[1220px] px-6 pt-28 pb-24 lg:px-12 md:pt-36 md:pb-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <p className="tile__eyebrow !text-[10.5px] !tracking-[0.30em]">
        <span aria-hidden className="tile__star">
          ✦
        </span>
        Out and back the same day
      </p>
      <h1 className="font-display mt-5 max-w-[16ch] text-[clamp(2.2rem,5.4vw,3.8rem)] leading-[1.03] font-light text-bone">
        Day trips
      </h1>
      <p className="mt-7 max-w-[58ch] text-[16px] leading-[1.8] text-muted">
        {EXCURSIONS.length} single-day escapes, private and chauffeured. Useful on their own, and
        useful for filling the day either side of a longer route.
      </p>

      <div className="mt-12">
        <Wall>
          {EXCURSIONS.map((e, i) => (
            <Tile
              key={e.id}
              alt={i % 4 === 1 || i % 4 === 2}
              priority={i < 3}
              eyebrow={e.location}
              title={e.title}
              href={`/excursions/${e.id}`}
              image={{ src: e.image, alt: e.title }}
              blurb={e.blurb}
              lines={[{ label: "Duration", value: e.duration }]}
              footLeft="Quote on enquiry"
            />
          ))}
        </Wall>
      </div>

      <p className="mono-note mt-6 !normal-case !tracking-[0.06em] text-faint">
        Prefer several days?{" "}
        <Link href="/tours" className="text-gold underline underline-offset-4">
          See the full itineraries →
        </Link>
      </p>
    </main>
  );
}
