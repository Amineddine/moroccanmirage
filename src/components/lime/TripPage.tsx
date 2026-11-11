import Link from "next/link";
import type { CSSProperties } from "react";
import { Crumbs, Faq, Facts, Head, Hero, JsonLd, Lines, Pic } from "@/components/lime/Ui";
import JourneyCard from "@/components/lime/JourneyCard";
import JourneyMap from "@/components/lime/JourneyMap";
import { LegLine } from "@/components/lime/Legs";
import { fromPrice } from "@/lib/price";
import { quoteHref, whatsapp } from "@/lib/contact";

import { SITE_URL } from "@/data/site";
import type { TripView } from "@/lib/trip";

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/** One template for every journey: the opening photograph, the facts, the map chapter, then what is included. */
export default function TripPage({ t }: { t: TripView }) {
  const url = `${SITE_URL}${t.href}`;
  const wa = `Hello, I'm interested in "${t.name}" (${t.days} days from ${t.cityName}).`;
  const faq = t.faq;
  const priceText = t.price ? fromPrice(t.price) : "Priced for your group, in writing within 24 hours";

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TouristTrip",
          name: t.name,
          description: t.intro[0],
          url,
          ...(t.hero ? { image: `${SITE_URL}${encodeURI(t.hero.src)}` } : {}),
          touristType: t.kindLabel,
          itinerary: {
            "@type": "ItemList",
            numberOfItems: t.itinerary.length,
            itemListElement: t.itinerary.map((x) => ({ "@type": "ListItem", position: x.day, name: x.title })),
          },
          provider: { "@id": `${SITE_URL}/#agency` },
          ...(t.price
            ? {
                offers: {
                  "@type": "Offer",
                  price: t.price.amount,
                  priceCurrency: t.price.currency,
                  availability: "https://schema.org/InStock",
                  url,
                  description: `From ${t.price.amount} ${t.price.currency} per person`,
                },
              }
            : {}),
        }}
      />
      {t.hero ? (
        <Hero p={t.hero} short quick caption={t.hero.caption}>
          <TripTitle t={t} />
        </Hero>
      ) : (
        <section className="section section--tight">
          <div className="wrap axis stack">
            <TripTitle t={t} />
          </div>
        </section>
      )}

      <section className="section section--tight" aria-label="At a glance">
        <div className="wrap stack--l axis" style={{ display: "flex", gap: "var(--s5)" }}>
          <Crumbs items={[{ name: "Journeys", href: "/tours" }, { name: t.cityName, href: `/tours/${t.city}` }, { name: t.name, href: t.href }]} />
          <Facts
            items={[
              { k: "Length", v: `${t.days} days, ${t.nights} nights` },
              t.dates ? { k: "Dates", v: t.dates } : { k: "Starts", v: t.start },
              { k: "Ends", v: t.end },
              { k: "Travel", v: t.travel },
              { k: "Price", v: t.price ? fromPrice(t.price) : "Priced for your group" },
            ]}
          />
          <span className="rule rv-rule" aria-hidden="true" />
          <div className="prose t-lead" style={{ textAlign: "center", maxWidth: "36em" }}>
            {t.intro.map((p, i) => (
              <p key={i} className="rv" style={d(i * 160)}>
                {p}
              </p>
            ))}
          </div>
          {t.highlights && t.highlights.length > 0 && (
            <div className="brief">
              <h2 className="t-label">The journey in brief</h2>
              <ul className="ticks">
                {t.highlights.map((h, i) => (
                  <li key={h} className="rv" style={d(i * 90)}>
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <section className="section section--tight" aria-labelledby="days-h" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <h2 id="days-h" className="sr-only">
            Day by day
          </h2>
          <div className="chapter" id={`ch-${t.id}`}>
            <div className="chapter__map">
              <JourneyMap id={t.id} chapter={`ch-${t.id}`} />
            </div>
            <ol className="days chapter__days">
              {t.itinerary.map((x) => (
                <li key={x.day} className="day" data-day={x.day} tabIndex={-1}>
                  <p className="day__n">Day {x.day}</p>
                  <h3 className="day__t">{x.title}</h3>
                  {x.route && <p className="day__route">{x.route}</p>}
                  {x.legs.length > 0 ? (
                    <ul className="day__legs">
                      {x.legs.map((l, i) => (
                        <li key={i}>
                          <LegLine l={l} />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    x.drive && <p className="day__route">{x.drive}</p>
                  )}
                  <p className="day__text">{x.text}</p>
                  {x.profile && <div className="profile" data-profile={x.day} />}
                  {(x.overnight || x.meals || x.lodging || x.altitude) && (
                    <dl className="day__facts">
                      {x.altitude && (
                        <>
                          <dt>On foot</dt>
                          <dd>{x.altitude}</dd>
                        </>
                      )}
                      {x.overnight && (
                        <>
                          <dt>Overnight</dt>
                          <dd>{x.overnight}</dd>
                        </>
                      )}
                      {x.meals && (
                        <>
                          <dt>Meals</dt>
                          <dd>{x.meals}</dd>
                        </>
                      )}
                      {x.lodging && (
                        <>
                          <dt>Lodging</dt>
                          <dd>{x.lodging}</dd>
                        </>
                      )}
                    </dl>
                  )}
                  {x.photo && <Pic p={x.photo} className="day__ph" sizes="(min-width: 860px) 40vw, 92vw" />}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="section section--deep" aria-labelledby="inc-h">
        <div className="wrap wrap--mid">
          <Head id="inc-h" title="What the price covers" lead={priceText} />
          <div className="halves" style={{ marginTop: "var(--s6)" }}>
            <div>
              <h3 className="t-label" style={{ marginBottom: 12 }}>
                Included
              </h3>
              <ul className="ticks">
                {t.included.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="t-label" style={{ marginBottom: 12 }}>
                Not included
              </h3>
              <ul className="ticks">
                {t.excluded.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          </div>
          {t.notes.length > 0 && (
            <div className="prose t-shade" style={{ margin: "var(--s5) auto 0", textAlign: "center" }}>
              {t.notes.map((n) => (
                <p key={n}>{n}</p>
              ))}
            </div>
          )}
          <div className="row row--center" style={{ marginTop: "var(--s6)" }}>
            <Link className="btn" href={quoteHref(t.id)}>
              Ask for a price
            </Link>
            <Link className="btn btn--quiet" href={`/customize?from=${t.city}`}>
              Change the route
            </Link>
            <a className="more" href={whatsapp(wa)} target="_blank" rel="noopener noreferrer">
              WhatsApp us
            </a>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="q-h">
        <div className="wrap wrap--narrow">
          <Head id="q-h" title="Before you book" />
          {t.practical && (
            <dl className="mkt__facts" style={{ marginTop: "var(--s5)" }}>
              {t.practical.map((p) => (
                <div key={p.label}>
                  <dt>{p.label}</dt>
                  <dd>{p.value}</dd>
                </div>
              ))}
            </dl>
          )}
          <div style={{ marginTop: "var(--s5)" }}>
            <Faq items={faq} />
          </div>
        </div>
      </section>

      {t.related.length > 0 && (
        <section className="section section--light" aria-labelledby="rel-h">
          <div className="wrap">
            <Head id="rel-h" title="Other journeys" />
            <ul className="jlist" style={{ marginTop: "var(--s6)" }}>
              {t.related.map((e, i) => (
                <JourneyCard key={e.id} e={e} delay={i * 140} sizes="(min-width: 1080px) 30vw, (min-width: 640px) 46vw, 92vw" />
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}

function TripTitle({ t }: { t: TripView }) {
  return (
    <>
      <p className="t-label" style={{ "--o": 0 } as CSSProperties}>
        {t.kindLabel}
      </p>
      <h1 className="t-hero" style={{ "--o": 1 } as CSSProperties}>
        {t.name}
      </h1>
      <p className="t-lead" style={{ "--o": 2 } as CSSProperties}>
        {t.days} days, {t.start === t.end ? `from ${t.start}` : `${t.start} to ${t.end}`}.{" "}
        <span className="price">{t.price ? fromPrice(t.price) : "Priced for your group"}</span>
      </p>
    </>
  );
}

