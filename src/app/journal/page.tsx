import type { Metadata } from "next";
import { Pair, Plane, Eyebrow, PlaneTitle, Blurb } from "@/components/plane/Plane";
import { JOURNAL } from "@/data/journal";
import { SITE_URL } from "@/data/site";

export const metadata: Metadata = {
  title: "Journal",
  description:
    "Notes from the road — film locations, seasons and the practical detail behind travelling in Morocco, written from the routes we actually drive.",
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
        <Eyebrow>Journal</Eyebrow>
        <PlaneTitle as="h1">Notes from the road</PlaneTitle>
        <Blurb>
          Film locations, seasons, and the practical detail behind travelling here — written from
          the routes we drive rather than from a press release.
        </Blurb>
      </Plane>

      {JOURNAL.map((e, i) => (
        <Pair
          key={e.slug}
          alt={i % 2 === 1}
          priority={i === 0}
          eyebrow={`${e.publishedLabel} · ${e.readingMinutes} min read`}
          title={e.title}
          href={`/journal/${e.slug}`}
          blurb={e.standfirst}
          ledger={[
            { label: "Topic", value: e.tags[0] },
            { label: "Places", value: e.tags.slice(1).join(" · ") || "—" },
          ]}
          image={e.hero}
          caption={e.tags.slice(1).join(" · ")}
          action="Read the piece"
        />
      ))}
    </main>
  );
}
