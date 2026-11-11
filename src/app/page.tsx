import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Hero, Head, Lines, Pic, JsonLd } from "@/components/lime/Ui";
import JourneyCard from "@/components/lime/JourneyCard";
import OverviewMap from "@/components/lime/OverviewMap";
import HeroMap from "@/components/lime/HeroMap";
import MarketTabs from "@/components/lime/MarketTabs";
import { catalog, KINDS } from "@/lib/catalog";
import { photo, placePhoto } from "@/lib/photos";
import { homepagePlaces } from "@/lib/catalogue";
import { STEPS } from "@/data/plain";
import { JOURNAL } from "@/data/journal";
import { EXCURSIONS } from "@/data/excursions";
import { SITE_URL } from "@/data/site";

export const metadata: Metadata = {
  title: { absolute: "Private Journeys Through Morocco | Moroccan Mirage" },
  description:
    "Private journeys through Morocco with your own driver-guide, by road, by rail and on foot, from the Atlantic coast to the edge of the Sahara. A written plan and a price within 24 hours.",
  alternates: { canonical: "/" },
};

const PROMISES = [
  { b: "Private, never a group", s: "Your party only, in your own vehicle, on your own schedule." },
  { b: "One driver-guide", s: "The same person from the airport to your last day." },
  { b: "Nothing to pay here", s: "A written day-by-day plan and a price come first." },
  { b: "Since 2018", s: "Based in Marrakech, on these roads all year." },
];

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/** The map's line for each way of travelling. */
const WAY_LINE: Record<string, string> = { private: "road", luxury: "road", rail: "rail", foot: "foot", "self-drive": "track", day: "each" };

export default function Home() {
  const all = catalog();
  const hero = photo("/photos/palm-trees-nearby-clay-homes.jpg")!;
  const camp = photo("/photos/desert-camp-from-above-beautiful.jpg")!;
  const guide = photo("/photos/img-2550.jpg")!;
  const featuredIds = ["grand-traverse", "figuig-and-the-desert-line", "atlas-to-atlantic"];
  const featured = [...featuredIds.map((id) => all.find((e) => e.id === id)).filter(Boolean), ...all].filter((e, i, a) => e && a.indexOf(e) === i).slice(0, 3);
  const sahara = all.filter((e) => e.regions.includes("sahara")).length;
  const places = homepagePlaces().slice(0, 6);
  const story = JOURNAL[0];
  const cover = story ? photo(story.cover) : undefined;
  const min = Math.min(...all.map((e) => e.days)), max = Math.max(...all.map((e) => e.days));

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Moroccan Mirage",
          url: SITE_URL,
          publisher: { "@id": `${SITE_URL}/#agency` },
        }}
      />
      <Hero p={hero} caption="An oasis on the road of the kasbahs" overlay={<HeroMap />} sky>
        <h1 className="t-hero" style={{ "--o": 0 } as CSSProperties}>
          Private journeys through Morocco
        </h1>
        <p className="t-lead" style={{ "--o": 1 } as CSSProperties}>
          From the Atlantic coast to the edge of the Sahara, with your own driver&#8209;guide, at your own pace.
        </p>
        <div className="row row--center" style={{ "--o": 2 } as CSSProperties}>
          <Link className="btn" href="/customize">
            Plan a journey
          </Link>
          <Link className="more" href="/tours">
            See the journeys
          </Link>
        </div>
      </Hero>

      <section className="section" aria-labelledby="promise-h">
        <div className="wrap promise">
          <Pic p={guide} ratio="4 / 5" sizes="(min-width: 960px) 44vw, 92vw" className="promise__ph" position="38% 50%" />
          <div className="promise__copy">
            <Lines id="promise-h" lines={["One driver-guide,", "from the first day", "to the last"]} className="t-title" />
            {/* The promises as stations on a route that draws itself, the way a journey is drawn on our maps. */}
            <ol className="promise__route rv-draw">
              {PROMISES.map((p, i) => (
                <li key={p.b} style={d(500 + i * 420)}>
                  <span className="promise__dot" aria-hidden="true" />
                  <b>{p.b}</b>
                  <span>{p.s}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="section section--tight" aria-labelledby="journeys-h" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Head id="journeys-h" title="Journeys" lead={`${all.length} journeys, from ${min} days to ${max}, by road, by rail and on foot.`} />
          <ul className="jlist" style={{ marginTop: "var(--s6)" }}>
            {featured.map((e, i) => e && <JourneyCard key={e.id} e={e} delay={i * 160} sizes="(min-width: 1080px) 30vw, (min-width: 640px) 46vw, 92vw" />)}
          </ul>
          <p className="axis" style={{ marginTop: "var(--s6)" }}>
            <Link className="more" href="/tours">
              See all {all.length} journeys
            </Link>
          </p>
        </div>
      </section>

      <section className="section section--light" aria-labelledby="map-h">
        <div className="wrap">
          <Head id="map-h" title="Every journey, drawn" lead="From Tangier to Tata, and from the Atlantic to Figuig. Each line is a route we drive, ride or walk." />
          <div style={{ marginTop: "var(--s6)" }}>
            <OverviewMap />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="ways-h">
        <div className="wrap wrap--mid">
          <Head id="ways-h" title="Ways to travel" />
          {/* Each way of travelling is drawn in the line it has on our maps: road, rail, on foot, desert track. */}
          <ul className="ways">
            {KINDS.map((k, i) => {
              const n = all.filter((e) => e.kind === k.id).length;
              if (!n) return null;
              return (
                <li key={k.id} className="rv-draw" style={d(300 + i * 160)}>
                  <Link href={`/tours?kind=${k.id}`}>
                    <span className="ways__k">{k.label}</span>
                    <span className={`ways__line ways__line--${WAY_LINE[k.id]}`} aria-hidden="true" />
                    <span className="ways__n t-num">{n} {n === 1 ? "journey" : "journeys"}</span>
                  </Link>
                </li>
              );
            })}
            <li className="rv-draw" style={d(300 + KINDS.length * 160)}>
              <Link href="/excursions">
                <span className="ways__k">Day trips</span>
                <span className="ways__line ways__line--each" aria-hidden="true" />
                <span className="ways__n t-num">{EXCURSIONS.length} from Marrakech and Fes</span>
              </Link>
            </li>
          </ul>
        </div>
      </section>

      <section aria-label="A night in the Sahara" className="camp">
        <div className="camp__ph">
          <Pic p={camp} ratio="21 / 9" sizes="100vw" depth caption={false} className="bleed-ph" />
          <p className="camp__cap">The camp at night, Erg Chebbi</p>
        </div>
        <div className="wrap axis" style={{ paddingBlock: "var(--s6) 0" }}>
          <p className="t-sub rv" style={{ maxWidth: "24em" }}>
            {sahara === all.length ? "Every one of our journeys reaches the Sahara" : `${sahara} of our ${all.length} journeys reach the Sahara`}, most with a night in a tented camp among the dunes.
          </p>
        </div>
      </section>

      <section className="section" aria-labelledby="steps-h">
        <div className="wrap">
          <Head id="steps-h" title={["Plan first,", "pay later"]} />
          {/* Three stations on one line: the line draws from the first to the last as the section arrives. */}
          <ol className="steps rv-draw">
            {STEPS.map((s, i) => (
              <li key={s.n} style={d(500 + i * 650)}>
                <span className="steps__n t-num" aria-hidden="true">{Number(s.n)}</span>
                <h3 className="t-sub">{s.h}</h3>
                <p className="t-shade">{s.p}</p>
              </li>
            ))}
          </ol>
          <p className="axis" style={{ marginTop: "var(--s5)" }}>
            <Link className="more" href="/about#booking">How booking works</Link>
          </p>
        </div>
      </section>

      <section className="section section--deep" aria-labelledby="places-h">
        <div className="wrap">
          <Head id="places-h" title="Places we know well" />
          <ul className="jlist" style={{ marginTop: "var(--s6)" }}>
            {places.map((pl, i) => {
              const p = placePhoto(pl.id);
              return (
                <li key={pl.id} className="jcard">
                  <Link href={`/places/${pl.id}`} className="jcard__link">
                    {p && <Pic p={p} ratio="3 / 2" caption={false} delay={i * 120} sizes="(min-width: 1080px) 30vw, (min-width: 640px) 46vw, 92vw" />}
                    <span className="jcard__name">{pl.name}</span>
                    <span className="jcard__meta t-num">On {pl.trips} of our journeys</span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="axis" style={{ marginTop: "var(--s6)" }}>
            <Link className="more" href="/places">All places</Link>
          </p>
        </div>
      </section>

      <section className="section" aria-labelledby="flights-h">
        <div className="wrap wrap--mid">
          <Head id="flights-h" title="Before you book flights" lead="The answers depend on the passport you hold. We link your own government's advice rather than paraphrase it." />
          <div style={{ marginTop: "var(--s5)" }}>
            <MarketTabs />
          </div>
        </div>
      </section>

      {story && (
        <section className="section section--light" aria-labelledby="journal-h">
          <div className="wrap story">
            {cover && (
              <Link href={`/journal/${story.slug}`} className="story__ph" tabIndex={-1} aria-hidden="true">
                <Pic p={cover} ratio="4 / 3" sizes="(min-width: 960px) 50vw, 92vw" caption={false} />
              </Link>
            )}
            <div className="story__copy">
              <p className="t-label rv">From the journal</p>
              <Lines id="journal-h" lines={[story.title]} className="t-title" />
              <p className="t-lead t-shade rv" style={d(400)}>{story.standfirst}</p>
              <Link className="more rv" style={d(600)} href={`/journal/${story.slug}`}>
                Read the story
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
