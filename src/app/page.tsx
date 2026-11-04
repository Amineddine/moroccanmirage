import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Plane, Eyebrow, PlaneTitle, Blurb, SectionHead, isGenerated } from "@/components/plane/Plane";
import Card from "@/components/plane/Card";
import RouteMap, { stopFractions } from "@/components/route/RouteMap";
import TraverseChapter from "@/components/home/TraverseChapter";
import { Steps, TrustRail, Faq, SITE_FAQ } from "@/components/plain/Plain";
import MarketTabs from "@/components/plain/MarketTabs";
import { homepagePlaces, GRAND_TRAVERSE, CITY_META } from "@/lib/catalogue";
import { CITY_IDS } from "@/data/tours";
import { GRAND_DAYS } from "@/data/grand-traverse";
import { EXCURSIONS } from "@/data/excursions";
import { PLACES } from "@/data/places";
import { AIRPORTS, plainName } from "@/data/plain";
import { dims } from "@/data/image-sizes";
import { allRoutes, legWeights, routeById, dayMarks } from "@/lib/routes";
import { SITE_URL, BRAND } from "@/data/site";

export const metadata: Metadata = {
  title: "Private Morocco Tours for US, UK & Australian Travelers",
  description:
    "Private, chauffeured Morocco tours with one driver from start to finish. 23 routes across the Sahara, the Atlas mountains and the old imperial cities. Visa-free for US, UK and Australian passport holders. Written plan and price within 24 hours.",
  alternates: { canonical: "/" },
};

function dateFor(dayNo: number) {
  const [y, m, d] = GRAND_TRAVERSE.startDate.split("-").map(Number);
  return new Date(y, m - 1, d + (dayNo - 1)).toLocaleDateString("en-GB", { day: "numeric", month: "long" });
}

/**
 * The front page has one job: make a first-time visitor from Denver, Leeds or
 * Adelaide understand, in about a minute, what is being sold, where it goes,
 * what it costs, and what happens if they write in.
 *
 * So: the map of every route over the opening photograph, the four things that
 * are true of every trip, how booking works, where the routes go, the flagship
 * trip told sideways, where you fly into, the practical answers for each of the
 * three countries our travellers come from, and the questions they ask.
 */
export default function Home() {
  const routes = allRoutes();
  const legs = legWeights().sort((a, b) => a.n - b.n);
  const places = homepagePlaces().slice(0, 6);
  const dayTrips = EXCURSIONS.slice(0, 3);
  const gt = routeById("grand-traverse")!;
  const gtMarks = dayMarks(gt, stopFractions(gt.stops));

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "TravelAgency",
      name: BRAND.name,
      url: SITE_URL,
      description: "Private, chauffeured tours of Morocco — 23 routes, one driver from start to finish.",
      areaServed: { "@type": "Country", name: "Morocco" },
      makesOffer: {
        "@type": "Offer",
        name: GRAND_TRAVERSE.name,
        price: String(GRAND_TRAVERSE.priceFrom),
        priceCurrency: GRAND_TRAVERSE.currency,
        availabilityStarts: GRAND_TRAVERSE.startDate,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: SITE_FAQ.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* The statement: the photograph, and every route we drive on top of it. */}
      <header className="hero home-hero">
        <Image
          src="/dades.png"
          alt="The Dades Valley in southern Morocco, eroded red rock above a green valley floor"
          fill
          priority
          sizes="100vw"
          className="hero__img"
        />
        <div aria-hidden className="hero__scrim home-hero__scrim" />
        <div className="home-hero__grid">
          <div className="hero__inner home-hero__text">
            <p className="hero__eyebrow">
              <i aria-hidden />
              For travelers from the US, UK &amp; Australia
            </p>
            <h1 className="hero__title mirage">Private Morocco tours</h1>
            <p className="hero__sub rise">
              One driver, one vehicle, the whole way — across the Sahara, the Atlas mountains and
              the old walled cities. {routes.length} routes to choose from, or we draw you a new
              one. You pay nothing on this website.
            </p>
            <p className="cta-row rise">
              <Link href="/tours" className="plane__cta plane__cta--light">
                See the {routes.length} trips
              </Link>
              <Link href="/customize" className="plane__cta plane__cta--light">
                Plan my own trip
              </Link>
            </p>
          </div>
          <div className="home-hero__map">
            <RouteMap
              lines={legs.map((l) => ({
                id: `${l.a}|${l.b}`,
                stops: [l.a, l.b],
                tone: "light",
                weight: 1.3 + l.n * 0.42,
              }))}
              draw="reveal"
              label={`Map of Morocco showing all ${routes.length} tour routes. The roads we drive most often are drawn thickest.`}
              className="rmap--on-dark"
            />
            <p className="home-hero__key">
              <span className="key-line" aria-hidden />
              Every road we drive. The thicker the line, the more of our trips use it
            </p>
          </div>
        </div>
        {/* Counted from the catalogue, not written. */}
        <div className="hero__facts">
          <span>Visa-free for US, UK &amp; AU passports</span>
          <span>{routes.length} private routes</span>
          <span>{CITY_IDS.length} airports to start from</span>
          <span>Written price in 24 hours</span>
        </div>
      </header>

      <TrustRail />

      {/* ── How this works ── */}
      <SectionHead
        eyebrow="How it works"
        title="Three steps, no deposit until you have the plan"
        blurb="Booking a two-week trip in a country you have not been to should not feel like a gamble. Here is the whole process."
        more={{ href: "/contact", label: "Get a quote" }}
      />
      <Steps />

      {/* ── Where the routes go ── */}
      <SectionHead
        eyebrow="Where you'll go"
        title="The places these roads reach"
        blurb="Names you may not know yet, in plain English. The number beside each one is how many of our trips include it."
        more={{ href: "/places", label: `All ${PLACES.length} places` }}
      />
      <ul className="card-grid card-grid--3 listing">
        {places.map((p, i) => (
          <li key={p.id}>
            <Card
              href={`/places/${p.id}`}
              image={p.image}
              eyebrow={plainName(p.id)}
              title={p.name}
              meta={`On ${p.trips} of our trips`}
              flag={p.placeholder}
              priority={i < 3}
            />
          </li>
        ))}
      </ul>

      {/* ── The flagship, told sideways ── */}
      <TraverseChapter
        mapId="trav-map"
        marks={gtMarks}
        days={GRAND_DAYS.map((d) => {
          const img = d.image ?? { src: GRAND_TRAVERSE.hero, alt: d.title };
          return {
            day: d.day,
            date: dateFor(d.day),
            title: d.title,
            route: d.route,
            drive: d.drive,
            night: d.overnight ? `${d.overnight.property}, ${d.overnight.city}` : "Fly home",
            image: { ...img, ...dims(img.src) },
            flag: isGenerated(img.src),
          };
        })}
        head={
          <div className="trav__head">
            <p className="plane__eyebrow">
              <i aria-hidden />
              Our flagship trip · set dates
            </p>
            <h2 className="trav__h mirage">{GRAND_TRAVERSE.name}</h2>
            <p className="trav__price">
              <b>US${GRAND_TRAVERSE.priceFrom.toLocaleString("en-US")}</b> per person, final price ·{" "}
              {GRAND_TRAVERSE.dates}
            </p>
            <p className="trav__note">
              Twelve days round the whole country, from Casablanca. Scroll to walk through the
              days — every hotel is named, and the price does not move.
            </p>
            <Link href="/tours/the-grand-traverse" className="plane__cta plane__cta--light">
              See all twelve days
            </Link>
          </div>
        }
        map={
          <RouteMap
            id="trav-map"
            lines={[
              { id: "grand-traverse-whole", stops: gt.stops, tone: "ghost", weight: 3 },
              { id: "grand-traverse", stops: gt.stops, tone: "light", weight: 4 },
            ]}
            draw="scroll"
            label="Map of the twelve-day Grand Traverse route, starting and ending in Casablanca"
            className="rmap--on-dark rmap--compact"
          />
        }
      />

      {/* ── Where you land ── */}
      <SectionHead
        eyebrow="Where you fly into"
        title="Four airports, twenty-two routes"
        blurb="Pick the city your flight lands in and the trip is built outward from there. We meet you inside the airport — no taxi, no transfer desk."
        more={{ href: "/tours", label: "See every trip" }}
      />
      <ul className="departures listing">
        {CITY_IDS.map((c) => {
          const rs = routes.filter((r) => r.city === c);
          const air = AIRPORTS[c];
          return (
            <li key={c} className="departures__city rise">
              <RouteMap
                lines={rs.map((r) => ({ id: r.id, stops: r.stops, tone: "hot", weight: 3 }))}
                nodes={[c]}
                focus={c}
                labels="none"
                draw="reveal"
                graticule
                label={`Map of the ${rs.length} routes that start in ${CITY_META[c].name}`}
                className="rmap--glyph"
              />
              <h3 className="departures__h">
                <Link href={`/tours/${c}`}>Land in {CITY_META[c].name}</Link>
              </h3>
              <p className="departures__n">
                {air.code} · {rs.length} trips · {Math.min(...rs.map((r) => r.days))}–
                {Math.max(...rs.map((r) => r.days))} days
              </p>
              <ul className="departures__list">
                {rs.map((r) => (
                  <li key={r.id}>
                    <Link href={r.href}>
                      <b>{r.days}D</b> {r.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>

      {/* ── Before you go ── */}
      <section className="before">
        <Plane>
          <Eyebrow>Before you go</Eyebrow>
          <PlaneTitle as="h2">Visas, flights and the practical part</PlaneTitle>
          <Blurb>
            The answers change depending on which passport you hold, so pick yours. We have linked
            your own government&rsquo;s travel advice rather than paraphrasing it.
          </Blurb>
          <MarketTabs />
        </Plane>
      </section>

      {/* ── Day trips ── */}
      <SectionHead
        eyebrow="Only got a day?"
        title="Day trips, back by evening"
        blurb="Single days out of the cities — worth doing on their own, and useful either side of a longer trip."
        more={{ href: "/excursions", label: `All ${EXCURSIONS.length} day trips` }}
      />
      <ul className="card-grid card-grid--3 listing">
        {dayTrips.map((e) => (
          <li key={e.id}>
            <Card
              href={`/excursions/${e.id}`}
              image={{ src: e.image, alt: e.title }}
              eyebrow={`Day trip · ${e.duration}`}
              title={e.location}
              note={e.blurb}
            />
          </li>
        ))}
      </ul>

      {/* ── Questions ── */}
      <section className="qa">
        <Plane>
          <Eyebrow>Questions</Eyebrow>
          <PlaneTitle as="h2">The ones people write in with</PlaneTitle>
          <Faq items={SITE_FAQ} />
        </Plane>
      </section>

      {/* ── The close ── */}
      <section className="closing">
        <RouteMap
          lines={routes.map((r) => ({ id: r.id, stops: r.stops, tone: "ghost", weight: 1.6 }))}
          labels="none"
          draw="reveal"
          label=""
          className="closing__map rmap--on-dark"
        />
        <Plane className="closing__plane">
          <Eyebrow>Nothing here quite right?</Eyebrow>
          <PlaneTitle as="h2">Tell us where you land. We draw the rest.</PlaneTitle>
          <Blurb>
            Six questions — how long you have, where you fly in, which parts of the country, what
            pace, which season, how many of you — and a written route with a price comes back
            within 24 hours. No payment, no sales call, no mailing list.
          </Blurb>
          <p className="cta-row rise">
            <Link href="/customize" className="plane__cta plane__cta--light">
              Plan my own trip
            </Link>
            <Link href="/contact" className="plane__cta plane__cta--light">
              Get a quote
            </Link>
            <Link href="/about" className="plane__cta plane__cta--light">
              Who we are
            </Link>
          </p>
        </Plane>
      </section>
    </main>
  );
}
