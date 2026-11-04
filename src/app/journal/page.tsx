import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHead from "@/components/fs/PageHead";
import Sign from "@/components/fs/Sign";
import { Btn, Go, WhatsApp } from "@/components/fs/Btn";
import { JsonLd } from "@/components/fs/Blocks";
import { JOURNAL, type JournalEntry } from "@/data/journal";
import { PLACES_BY_ID } from "@/data/places";
import { SITE_URL } from "@/data/site";
import { photo } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Travel notes",
  description:
    "Notes from the road: film locations, seasons and the practical detail of travelling in Morocco, written from the routes we actually drive.",
  alternates: { canonical: "/journal" },
};

const no = (i: number) => String(JOURNAL.length - i).padStart(2, "0");

/** One entry as the lead story: its number painted big, the photograph, the standfirst. */
function Lead({ e, n }: { e: JournalEntry; n: string }) {
  const cover = photo(e.cover)!;
  return (
    <article className="jlead" aria-labelledby={`j-${e.slug}`}>
      <Link href={`/journal/${e.slug}`} className="jlead__media" tabIndex={-1} aria-hidden="true">
        <Image
          src={cover.src}
          alt=""
          width={cover.width}
          height={cover.height}
          priority
          fetchPriority="high"
          sizes="(min-width: 960px) 56vw, 92vw"
        />
        <span className="jlead__no">
          <span className="sign" data-shade={`No. ${n}`}>
            No. {n}
          </span>
        </span>
      </Link>
      <div className="jlead__text">
        <p className="label">
          {e.publishedLabel} · {e.readingMinutes} min read
        </p>
        <h2 id={`j-${e.slug}`} className="jlead__t">
          <Link href={`/journal/${e.slug}`}>{e.title}</Link>
        </h2>
        <p className="jlead__s">{e.standfirst}</p>
        <ul className="jlead__tags" aria-label="Places in this piece">
          {e.places.map((id) =>
            PLACES_BY_ID[id] ? (
              <li key={id}>
                <Link className="chip" href={`/places/${id}`}>
                  {PLACES_BY_ID[id].name}
                </Link>
              </li>
            ) : null
          )}
        </ul>
        <Go href={`/journal/${e.slug}`}>Read the piece</Go>
      </div>
    </article>
  );
}

export default function JournalIndex() {
  const [first, ...rest] = JOURNAL;
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Blog",
          name: "Moroccan Mirage Journal",
          url: `${SITE_URL}/journal`,
          publisher: { "@id": `${SITE_URL}/#agency` },
          blogPost: JOURNAL.map((e) => ({
            "@type": "BlogPosting",
            headline: e.title,
            datePublished: e.published,
            ...(e.corrected ? { dateModified: e.corrected.date } : {}),
            image: `${SITE_URL}${e.cover}`,
            url: `${SITE_URL}/journal/${e.slug}`,
          })),
        }}
      />
      <PageHead
        crumbs={[{ name: "Journal", href: "/journal" }]}
        label="The journal"
        title="Notes from the road."
        lead="Film locations, seasons and the practical detail behind travelling here, written from the routes we drive rather than from a press release."
        wide
      >
        <div className="row">
          <Btn href="/customize" kind="cobalt" arrow>
            Plan my trip
          </Btn>
          <WhatsApp text="Hello, I've been reading your travel notes and have a question." />
        </div>
      </PageHead>

      <section className="field field--tight" aria-label="Latest" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Lead e={first} n={no(0)} />
        </div>
      </section>

      {rest.length > 0 && (
        <section className="field field--tight" aria-labelledby="more-h" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <h2 id="more-h" className="label">
              Earlier notes
            </h2>
            <ul className="trips" style={{ marginTop: 14 }}>
              {rest.map((e, i) => (
                <li key={e.slug}>
                  <Link href={`/journal/${e.slug}`} className="trip">
                    <span className="trip__d num" aria-hidden="true">
                      {no(i + 1)}
                    </span>
                    <span className="trip__t">{e.title}</span>
                    <span className="trip__r">{e.standfirst}</span>
                    <span className="trip__p">
                      {e.publishedLabel} · {e.readingMinutes} min
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="field field--saffron" aria-labelledby="rule-h">
        <div className="wrap split">
          <div className="stack">
            <Sign id="rule-h" size="l" text="Confirmed, or only reported." />
            <p className="lead">Where a claim is thin or contested, we mark it rather than smooth it over. Every piece uses the same two boards.</p>
          </div>
          <div className="legend">
            <div className="claim claim--yes">
              <p className="claim__h">Confirmed</p>
              <p>Established across independent reporting. Safe to plan a trip around.</p>
            </div>
            <div className="claim claim--maybe">
              <p className="claim__h">Only reported</p>
              <p>Named in secondary coverage and not established. Recorded, and updated if it is ever confirmed.</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
