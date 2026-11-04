import type { Metadata } from "next";
import { Plane, Eyebrow, PlaneTitle, Blurb } from "@/components/plane/Plane";
import Card from "@/components/plane/Card";
import { JOURNAL } from "@/data/journal";
import { SITE_URL } from "@/data/site";

export const metadata: Metadata = {
  title: "Travel notes",
  description:
    "Notes from the road — film locations, seasons and the practical detail of travelling in Morocco, written from the routes we actually drive.",
  alternates: { canonical: "/journal" },
};

export default function JournalIndex() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Moroccan Mirage Journal",
    url: `${SITE_URL}/journal`,
    blogPost: JOURNAL.map((e) => ({
      "@type": "BlogPosting",
      headline: e.title,
      datePublished: e.published,
      url: `${SITE_URL}/journal/${e.slug}`,
    })),
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Plane>
        <Eyebrow>Travel notes</Eyebrow>
        <PlaneTitle as="h1">Notes from the road</PlaneTitle>
        <Blurb>
          Film locations, seasons, and the practical detail behind travelling here — written from
          the routes we drive rather than from a press release.
        </Blurb>
      </Plane>

      <ul className="card-grid card-grid--2 listing">
        {JOURNAL.map((e, i) => (
          <li key={e.slug}>
            <Card
              href={`/journal/${e.slug}`}
              image={e.hero}
              eyebrow={`${e.publishedLabel} · ${e.readingMinutes} min read`}
              title={e.title}
              note={e.standfirst}
              meta={e.tags.join(" · ")}
              priority={i === 0}
              sizes="(min-width: 900px) 46vw, 92vw"
            />
          </li>
        ))}
      </ul>
    </main>
  );
}
