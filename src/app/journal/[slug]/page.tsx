import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHead from "@/components/fs/PageHead";
import Sign from "@/components/fs/Sign";
import { Btn, WhatsApp } from "@/components/fs/Btn";
import { Board, Card, JsonLd, TripList } from "@/components/fs/Blocks";
import { JOURNAL, JOURNAL_BY_SLUG, type Block } from "@/data/journal";
import { PLACES_BY_ID, REGIONS } from "@/data/places";
import { SITE_URL, BRAND } from "@/data/site";
import { plainName } from "@/data/plain";
import { allRoutes } from "@/lib/routes";
import { tripRows } from "@/lib/rows";
import { photo, placePhoto } from "@/lib/photos";

export function generateStaticParams() {
  return JOURNAL.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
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
      ...(e.corrected ? { modifiedTime: e.corrected.date } : {}),
    },
  };
}

/** A heading opens a new section; everything before the first one is the opening. */
function sections(blocks: Block[]) {
  const out: { heading?: string; blocks: Block[] }[] = [{ blocks: [] }];
  for (const b of blocks) {
    if (b.kind === "heading") out.push({ heading: b.text, blocks: [] });
    else out[out.length - 1].blocks.push(b);
  }
  return out.filter((s) => s.heading || s.blocks.length);
}

const signText = (s: string) => (/[.?!]$/.test(s) ? s : `${s}.`);

function Rows({ rows }: { rows: { label: string; value: string }[] }) {
  return (
    <dl>
      {rows.map((r) => (
        <div key={r.label}>
          <dt>{r.label}</dt>
          <dd>{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Piece({ b, first }: { b: Block; first: boolean }) {
  switch (b.kind) {
    case "para":
      return <p className={first ? "art__first" : undefined}>{b.text}</p>;
    case "confirmed":
      return (
        <div className="claim claim--yes">
          <p className="claim__h">
            <b>Confirmed</b> · {b.title}
          </p>
          <Rows rows={b.rows} />
        </div>
      );
    case "reported":
      return (
        <div className="claim claim--maybe">
          <p className="claim__h">
            <b>Only reported</b> · {b.title}
          </p>
          <p className="claim__note">{b.note}</p>
          <Rows rows={b.rows} />
        </div>
      );
    case "trips": {
      const routes = allRoutes().filter((r) => b.through.every((id) => r.stops.includes(id)));
      // Each row's route names the places the list is about, in the order the trip reaches them.
      const rows = tripRows(routes).map((row, k) => {
        const st = routes[k].stops;
        const keep = st.filter((id, x) => x === 0 || x === st.length - 1 || b.through.includes(id));
        return { ...row, route: keep.filter((id, x) => id !== keep[x - 1]).map((id) => PLACES_BY_ID[id]?.name ?? id).join(" → ") };
      });
      return (
        <div className="claim claim--trips">
          <p className="claim__h">{b.title}</p>
          <p className="claim__note">{b.note}</p>
          <TripList rows={rows} compact />
        </div>
      );
    }
    case "figure": {
      const p = photo(b.src);
      return (
        <figure className="art__fig rise">
          <div className="photo__frame">
            <Image
              src={b.src}
              alt={p?.alt ?? b.alt}
              width={p?.width ?? b.width}
              height={p?.height ?? b.height}
              sizes="(min-width: 960px) 52vw, 92vw"
            />
          </div>
          <figcaption className="cap">
            <span>{b.caption}</span>
            {b.credit && <span>© {b.credit}</span>}
          </figcaption>
        </figure>
      );
    }
    default:
      return null;
  }
}

export default async function JournalEntryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const e = JOURNAL_BY_SLUG[slug];
  if (!e) notFound();

  const n = String(JOURNAL.length - JOURNAL.indexOf(e)).padStart(2, "0");
  const places = e.places.map((id) => PLACES_BY_ID[id]).filter(Boolean);
  const regions = [...new Set(places.map((p) => p.region))];
  const planHref = `/customize?r=${regions.join(",")}`;
  const parts = sections(e.blocks);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: e.title,
          description: e.standfirst,
          datePublished: e.published,
          dateModified: e.corrected?.date ?? e.published,
          url: `${SITE_URL}/journal/${e.slug}`,
          image: `${SITE_URL}${e.cover}`,
          author: { "@type": "Organization", name: BRAND.name, url: SITE_URL },
          publisher: { "@id": `${SITE_URL}/#agency` },
          mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}/journal/${e.slug}` },
          isPartOf: { "@type": "Blog", name: "Moroccan Mirage Journal", url: `${SITE_URL}/journal` },
          about: places.map((p) => ({ "@type": "TouristAttraction", name: p.name, url: `${SITE_URL}/places/${p.id}` })),
        }}
      />
      <PageHead
        crumbs={[
          { name: "Journal", href: "/journal" },
          { name: e.title, href: `/journal/${e.slug}` },
        ]}
        label={`No. ${n} · ${e.tags[0]}`}
        title={e.title}
        size="long"
        lead={e.standfirst}
        media={
          <figure className="photo photo--wide">
            <div className="photo__frame">
              <Image
                src={e.hero.src}
                alt={e.hero.alt}
                width={e.hero.width}
                height={e.hero.height}
                priority
                fetchPriority="high"
                sizes="(min-width: 960px) 56vw, 92vw"
              />
            </div>
            <figcaption className="art__credit">
              <span>{e.hero.caption}</span>
              {e.hero.credit && <span>© {e.hero.credit}</span>}
            </figcaption>
          </figure>
        }
      >
        <Board
          items={[
            {
              k: "Published",
              v: (
                <>
                  <time dateTime={e.published}>{e.publishedLabel}</time>
                  {e.corrected && (
                    <>
                      {" · corrected "}
                      <a href="#correction">
                        <time dateTime={e.corrected.date}>{e.corrected.label}</time>
                      </a>
                    </>
                  )}
                </>
              ),
            },
            { k: "Reading time", v: `${e.readingMinutes} minutes` },
            {
              k: "Places",
              v: (
                <span className="board__links">
                  {places.map((p) => (
                    <Link key={p.id} href={`/places/${p.id}`}>
                      {p.name}
                    </Link>
                  ))}
                </span>
              ),
            },
          ]}
        />
        <div className="row">
          <Btn href={planHref} kind="cobalt" arrow>
            Build this route
          </Btn>
          <WhatsApp text={`Hello, I read "${e.title}" and I'd like a route that reaches ${places.slice(0, 2).map((p) => p.name).join(" and ")}.`} />
        </div>
      </PageHead>

      <div className="field field--tight art-field">
        <div className="wrap art">
          {parts.map((s, i) => {
            const id = `part-${i}`;
            return (
              <section key={id} className="art__sec" aria-labelledby={s.heading ? id : undefined} aria-label={s.heading ? undefined : "Introduction"}>
                <div className="art__side">
                  {s.heading ? (
                    <Sign id={id} size="m" text={signText(s.heading)} />
                  ) : (
                    <div className="legend legend--mini">
                      <p className="label">How to read this piece</p>
                      <p className="legend__row">
                        <span className="legend__sw" aria-hidden="true" />
                        <span>
                          <b>Confirmed:</b> established across independent reporting.
                        </span>
                      </p>
                      <p className="legend__row">
                        <span className="legend__sw legend__sw--maybe" aria-hidden="true" />
                        <span>
                          <b>Only reported:</b> named in secondary coverage, not established.
                        </span>
                      </p>
                    </div>
                  )}
                </div>
                <div className="art__body">
                  {s.blocks.map((b, j) => (
                    <Piece key={j} b={b} first={i === 0 && j === 0} />
                  ))}
                </div>
              </section>
            );
          })}
          {e.corrected && (
            <aside id="correction" className="art__sec art__corr" aria-labelledby="corr-h">
              <div className="art__side">
                <h2 id="corr-h" className="label">
                  Correction · {e.corrected.label}
                </h2>
              </div>
              <div className="art__body">
                <p>{e.corrected.note}</p>
              </div>
            </aside>
          )}
        </div>
      </div>

      <section className="field field--tight" aria-labelledby="places-h">
        <div className="wrap">
          <div className="shead">
            <Sign id="places-h" size="l" text="The places in this piece." />
          </div>
          <ul className="cards">
            {places.map((p) => (
              <li key={p.id}>
                <Card
                  href={`/places/${p.id}`}
                  photo={placePhoto(p.id)}
                  plate={{ id: p.id, name: p.name, kicker: REGIONS[p.region], fact: plainName(p.id) }}
                  kicker={plainName(p.id) || REGIONS[p.region]}
                  title={p.name}
                  meta="See the place"
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="field field--cobalt on-dark" aria-labelledby="close-h">
        <div className="wrap stack">
          <Sign id="close-h" size="xl" text={e.close ?? "Go and see it for yourself."} />
          <p className="lead">
            Tell us how many days you have. A written route that reaches {places.slice(0, 2).map((p) => p.name).join(" and ")}, with a price, comes back within 24 hours.
          </p>
          <div className="row">
            <Btn href={planHref} kind="saffron" arrow>
              Build this route
            </Btn>
            <Btn href="/contact" kind="white">
              Get my price
            </Btn>
            <WhatsApp text={`Hello, I'd like a private route that reaches ${places.slice(0, 2).map((p) => p.name).join(" and ")}.`} />
          </div>
        </div>
      </section>
    </>
  );
}
