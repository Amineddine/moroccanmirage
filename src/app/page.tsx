import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Sign from "@/components/fs/Sign";
import { Btn, Go, WhatsApp } from "@/components/fs/Btn";
import { PhotoBox } from "@/components/fs/Media";
import { Board, Card, Faq, Promises, RouteLine, Steps } from "@/components/fs/Blocks";
import MarketTabs from "@/components/fs/MarketTabs";
import { homepagePlaces, CITY_META, GRAND_TRAVERSE } from "@/lib/catalogue";
import { CITY_IDS } from "@/data/tours";
import { GRAND_DAYS } from "@/data/grand-traverse";
import { EXCURSIONS } from "@/data/excursions";
import { PLACES, REGIONS } from "@/data/places";
import { AIRPORTS, plainName } from "@/data/plain";
import { SITE_FAQ } from "@/data/faq";
import { tripName } from "@/data/names";
import { allRoutes, routeById } from "@/lib/routes";
import { photo, placePhoto } from "@/lib/photos";
import { quoteHref } from "@/lib/contact";

export const metadata: Metadata = {
  title: { absolute: "Private Morocco Tours with One Driver | Moroccan Mirage" },
  description:
    "Private, chauffeured Morocco tours with one driver from start to finish: 23 routes from 3 to 15 days. A written plan and a price within 24 hours.",
  alternates: { canonical: "/" },
};

function dateFor(dayNo: number) {
  const [y, m, d] = GRAND_TRAVERSE.startDate.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + (dayNo - 1))).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
}

export default function Home() {
  const routes = allRoutes();
  const gt = routeById("grand-traverse")!;
  const places = homepagePlaces().slice(0, 6);
  const doors = photo("/photos/b-31.jpg")!;
  const blue = photo("/photos/chefchaouen-1.jpg")!;

  return (
    <>
      {/* ── The live sun ── */}
      <section className="sunhero" data-sun-hero aria-labelledby="home-h1">
        <div className="sunhero__in wrap">
          <p className="sign sunhero__word" aria-hidden="true" data-shade="Morocco">
            Morocco
          </p>
          <div className="sunhero__photo">
            <Image
              src={doors.src}
              alt={doors.alt}
              width={doors.width}
              height={doors.height}
              priority
              fetchPriority="high"
              sizes="(min-width: 900px) 58vw, 100vw"
              style={{ objectPosition: "50% 60%" }}
            />
          </div>
          <div className="sunhero__copy">
            <p className="label sunhero__live" data-live="line" suppressHydrationWarning>
              Marrakech, Morocco · on Morocco time (UTC+1)
            </p>
            <h1 id="home-h1" className="sunhero__h">
              Private Morocco tours, with one driver from the first morning to the last.
            </h1>
            <div className="row">
              <Btn href="/tours" arrow>
                Find my trip
              </Btn>
              <Btn href="/customize" kind="cobalt">
                Plan my own
              </Btn>
              <WhatsApp text="Hello, I'm planning a private trip to Morocco." />
            </div>
            <ul className="sunhero__facts" aria-label="Every trip">
              <li>{routes.length} private routes</li>
              <li>Visa-free for US, UK &amp; AU</li>
              <li>Written price in 24 hours</li>
              <li>Nothing to pay here</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ── What is true of every trip ── */}
      <section className="field field--saffron" aria-labelledby="promise-h">
        <div className="wrap">
          <div className="shead">
            <Sign id="promise-h" size="xl" text="One driver. The whole of Morocco." />
          </div>
          <Promises />
        </div>
      </section>

      {/* ── How booking works ── */}
      <section className="field" aria-labelledby="steps-h">
        <div className="wrap">
          <div className="shead">
            <div className="shead__row">
              <Sign id="steps-h" size="l" text="Plan first. Pay later." />
              <Go href="/about#booking">How booking works</Go>
            </div>
            <p className="lead">You see the whole plan and the price in writing before you pay anything, and nothing is ever paid on this website.</p>
          </div>
          <Steps />
        </div>
      </section>

      {/* ── The flagship ── */}
      <section className="field field--carbon on-dark" aria-labelledby="gt-h">
        <div className="wrap">
          <div className="shead">
            <p className="label">
              <span className="label--chip">Our flagship · set dates</span>
            </p>
            <Sign id="gt-h" size="xl" text={GRAND_TRAVERSE.name} />
          </div>
          <div className="split">
            <div className="stack">
              <div className="board board--saffron">
                <p className="price num">US${GRAND_TRAVERSE.priceFrom.toLocaleString("en-US")}</p>
                <p className="h4" style={{ marginTop: 10 }}>
                  per person, the final price. {GRAND_TRAVERSE.dates}.
                </p>
              </div>
              <p className="lead">{GRAND_TRAVERSE.subtitle} Every hotel is named before you book.</p>
              <div className="row">
                <Btn href="/tours/the-grand-traverse" kind="white" arrow>
                  See all twelve days
                </Btn>
                <Btn href={quoteHref("the-grand-traverse")} kind="saffron">
                  Hold my place
                </Btn>
              </div>
            </div>
            <PhotoBox p={blue} sizes="(min-width: 960px) 56vw, 92vw" caption="Day 2 · Chefchaouen" />
          </div>
          <div style={{ marginTop: "var(--sp-5)" }}>
            <RouteLine stops={gt.stops} dayEnds={gt.dayEnds} label="The Grand Traverse route, stop by stop" />
          </div>
          <Board
            className="board--cols"
            tone="white"
            items={GRAND_DAYS.slice(0, 12).map((d) => ({
              k: `Day ${String(d.day).padStart(2, "0")} · ${dateFor(d.day)}`,
              v: d.day === 6 ? `${d.title} — a new-moon night in the dunes` : d.title,
            }))}
          />
        </div>
      </section>

      {/* ── Where you land ── */}
      <section className="field" aria-labelledby="land-h">
        <div className="wrap">
          <div className="shead">
            <Sign id="land-h" size="xl" text="Land in four cities." />
            <p className="lead">Pick the airport your flight lands at. Your driver is waiting inside arrivals, and the trip runs outward from there.</p>
          </div>
          <div className="airports">
            {CITY_IDS.map((c) => {
              const rs = routes.filter((r) => r.city === c);
              return (
                <article key={c} className="airport">
                  <p className="airport__code">
                    {AIRPORTS[c].code} · {AIRPORTS[c].name}
                  </p>
                  <h3>
                    <Link href={`/tours/${c}`} style={{ textDecoration: "none" }}>
                      <Sign as="span" size="m" text={CITY_META[c].name} />
                    </Link>
                  </h3>
                  <p className="label">
                    {rs.length} trips · {Math.min(...rs.map((r) => r.days))}–{Math.max(...rs.map((r) => r.days))} days
                  </p>
                  <ul className="airport__list">
                    {rs.map((r) => (
                      <li key={r.id}>
                        <Link href={r.href}>
                          <b className="num">{r.days}d</b>
                          <span>{tripName(r.id, r.title)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Where the roads go ── */}
      <section className="field field--tight" aria-labelledby="places-h">
        <div className="wrap">
          <div className="shead">
            <div className="shead__row">
              <Sign id="places-h" size="l" text="Where the roads go." />
              <Go href="/places">All {PLACES.length} places</Go>
            </div>
            <p className="lead">Names you may not know yet, said plainly. Each card shows how many of our trips go there.</p>
          </div>
          <ul className="cards">
            {places.map((p) => (
              <li key={p.id}>
                <Card
                  href={`/places/${p.id}`}
                  photo={placePhoto(p.id)}
                  plate={{ id: p.id, name: p.name, kicker: REGIONS[p.region], fact: plainName(p.id) }}
                  kicker={plainName(p.id)}
                  title={p.name}
                  meta={`On ${p.trips} of our trips`}
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Before you go ── */}
      <section className="field" aria-labelledby="go-h">
        <div className="wrap">
          <div className="shead">
            <Sign id="go-h" size="l" text="Before you book flights." />
            <p className="lead">The answers change with the passport you hold, so pick yours. We link your own government&rsquo;s advice rather than paraphrase it.</p>
          </div>
          <MarketTabs />
        </div>
      </section>

      {/* ── Day trips ── */}
      <section className="field field--tight" aria-labelledby="day-h">
        <div className="wrap">
          <div className="shead">
            <div className="shead__row">
              <Sign id="day-h" size="l" text="Out and back in a day." />
              <Go href="/excursions">All {EXCURSIONS.length} day trips</Go>
            </div>
          </div>
          <ul className="cards">
            {EXCURSIONS.slice(0, 3).map((e) => (
              <li key={e.id}>
                <Card
                  href={`/excursions/${e.id}`}
                  photo={photo(e.image)}
                  kicker={e.duration}
                  title={e.location}
                  note={e.blurb}
                  meta="Priced for your group"
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Questions ── */}
      <section className="field" aria-labelledby="faq-h">
        <div className="wrap split">
          <div className="shead">
            <Sign id="faq-h" size="l" text="What people ask first." />
            <p className="lead">Answered from our booking terms. Anything else, ask us on WhatsApp and a person replies.</p>
          </div>
          <Faq items={SITE_FAQ} />
        </div>
      </section>

      {/* ── The close ── */}
      <section className="field field--cobalt on-dark" aria-labelledby="close-h">
        <div className="wrap stack">
          <Sign id="close-h" size="xl" text="Tell us where you land. We draw the rest." />
          <p className="lead">Answer a few questions and a written route with a price comes back within 24 hours. No payment, no sales call, no mailing list.</p>
          <div className="row">
            <Btn href="/customize" kind="saffron" arrow>
              Plan my own trip
            </Btn>
            <Btn href="/contact" kind="white">
              Get my price
            </Btn>
            <WhatsApp text="Hello, I'd like help planning a private trip to Morocco." />
          </div>
        </div>
      </section>
    </>
  );
}
