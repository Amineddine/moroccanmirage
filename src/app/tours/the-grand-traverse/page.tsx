import type { Metadata } from "next";
import PageHead from "@/components/fs/PageHead";
import Sign from "@/components/fs/Sign";
import { PhotoBox } from "@/components/fs/Media";
import { Board, Faq, JsonLd, RouteLine, Words } from "@/components/fs/Blocks";
import { Btn, WhatsApp } from "@/components/fs/Btn";
import {
  GRAND_TRAVERSE as GT,
  GRAND_DAYS,
  GRAND_STAYS,
  GRAND_INCLUDED,
  GRAND_EXCLUDED,
  GRAND_PRACTICAL,
  GRAND_FAQ,
} from "@/data/grand-traverse";
import { SITE_URL } from "@/data/site";
import { imperial } from "@/data/plain";
import { routeById } from "@/lib/routes";
import { dayPhoto, photo } from "@/lib/photos";
import { quoteHref } from "@/lib/contact";

export const metadata: Metadata = {
  title: "The Grand Traverse — 12 days, set dates",
  description: `Twelve days round the whole of Morocco from Casablanca, ${GT.dates}. Every hotel named, one driver, US$${GT.priceFrom.toLocaleString("en-US")} per person, final price.`,
  alternates: { canonical: "/tours/the-grand-traverse" },
};

function dateFor(dayNo: number) {
  const [y, m, d] = GT.startDate.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + (dayNo - 1))).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", timeZone: "UTC" });
}

/** The flagship, and the only complete record on the site: hotels, meals, dates, price. */
export default function GrandTraversePage() {
  const route = routeById("grand-traverse")!;
  const hero = photo("/photos/7r502742.jpg")!;
  const used = new Set<string>([hero.src]);
  const price = `US$${GT.priceFrom.toLocaleString("en-US")}`;
  const wa = `Hello, I'd like to hold a place on The Grand Traverse (${GT.dates}).`;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TouristTrip",
          name: GT.name,
          description: GT.subtitle,
          url: `${SITE_URL}/tours/the-grand-traverse`,
          image: `${SITE_URL}${hero.src}`,
          offers: {
            "@type": "Offer",
            price: String(GT.priceFrom),
            priceCurrency: GT.currency,
            description: "Final price, per person",
            availabilityStarts: GT.startDate,
            validThrough: "2026-08-31",
            url: `${SITE_URL}/tours/the-grand-traverse`,
          },
          itinerary: {
            "@type": "ItemList",
            numberOfItems: GRAND_DAYS.length,
            itemListElement: GRAND_DAYS.map((d) => ({ "@type": "ListItem", position: d.day, name: d.title })),
          },
          provider: { "@id": `${SITE_URL}/#agency` },
        }}
      />
      <PageHead
        crumbs={[{ name: "Tours", href: "/tours" }, { name: GT.name, href: "/tours/the-grand-traverse" }]}
        label="Our flagship · 12-day private tour · set dates"
        title={GT.name}
        lead={`${GT.subtitle} One driver for all twelve days, and every hotel named before you book.`}
        media={<PhotoBox p={hero} ratio="wide" priority sizes="(min-width: 960px) 56vw, 92vw" caption="The dunes at last light — day 6" />}
      >
        <div className="board board--saffron">
          <p className="price num">{price}</p>
          <p className="h4" style={{ marginTop: 10 }}>per person · the final price, not a starting figure</p>
        </div>
        <Board
          items={[
            { k: "Dates", v: GT.dates },
            { k: "How long", v: `${GT.days} days, ${GT.nights} nights` },
            { k: "The driving", v: `Round trip from Casablanca, about ${GT.distanceMi.toLocaleString("en-US")} miles` },
          ]}
        />
        <div className="row">
          <Btn href={quoteHref("the-grand-traverse")} arrow>
            Hold my place
          </Btn>
          <Btn href="/customize" kind="cobalt">
            Same route, my dates
          </Btn>
          <WhatsApp text={wa} />
        </div>
      </PageHead>

      <section className="field field--carbon on-dark" aria-labelledby="terms-h">
        <div className="wrap split">
          <div className="stack">
            <Sign id="terms-h" size="l" text={`${price} per person.`} />
            <p className="lead">
              The final price for the twelve days: all the driving, the hotels named below, the desert camp and the guides. International flights are not included. {GT.priceNote}. This price holds until {GT.quotation.validBefore}.
            </p>
          </div>
          <Board
            tone="white"
            items={[
              { k: "To hold a place", v: GT.quotation.payment },
              { k: "Validity", v: `This offer is valid before ${GT.quotation.validBefore}. Prices may change after this date; we recommend booking early to secure the best price.` },
              ...GT.quotation.notes.map((n, i) => ({ k: i ? `Note ${i + 1}` : "Note", v: n })),
            ]}
          />
        </div>
      </section>

      <section className="field field--tight" aria-labelledby="route-h">
        <div className="wrap">
          <h2 id="route-h" className="count">
            The route, night by night
          </h2>
          <RouteLine stops={route.stops} dayEnds={route.dayEnds} label="The Grand Traverse route, stop by stop" />
        </div>
      </section>

      <section className="field" aria-labelledby="days-h" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="shead">
            <Sign id="days-h" size="l" text="Twelve days, one by one." />
          </div>
          <ol className="days">
            {GRAND_DAYS.map((d) => {
              const p = dayPhoto(d, used);
              return (
                <li key={d.day} className={`day${p ? "" : " day--nophoto"}`}>
                  <p className="day__num num" aria-hidden="true" data-shade={String(d.day).padStart(2, "0")}>
                    {String(d.day).padStart(2, "0")}
                  </p>
                  <div className="day__body">
                    <p className="label">{dateFor(d.day)}</p>
                    <h3 className="h3">
                      <span className="sr-only">Day {d.day}: </span>
                      {d.title}
                    </h3>
                    <div className="day__meta">
                      <span>{imperial(d.drive)}</span>
                      <span className="is-night">{d.overnight ? `Night: ${d.overnight.property}` : "Fly home"}</span>
                    </div>
                    <p className="body">{imperial(d.body)}</p>
                    <dl className="day__facts">
                      <div>
                        <dt>Route</dt>
                        <dd>{d.route}</dd>
                      </div>
                      <div>
                        <dt>Meals</dt>
                        <dd>{d.meals}</dd>
                      </div>
                      {d.overnight && (
                        <div>
                          <dt>Where you sleep</dt>
                          <dd>
                            {d.overnight.property}, {d.overnight.city}
                          </dd>
                        </div>
                      )}
                    </dl>
                    {d.day === 6 && (
                      <p className="day__note">
                        This night falls on a new moon (the April new moon is at 00:51 Morocco time on 7 April), so the sky over the dunes is as dark as it gets all month.
                      </p>
                    )}
                  </div>
                  {p && <PhotoBox p={p} className="day__photo" sizes="(min-width: 900px) 34vw, 92vw" />}
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="field field--saffron" aria-labelledby="stay-h">
        <div className="wrap split">
          <div className="stack">
            <Sign id="stay-h" size="l" text="Nine hotels, named up front." />
            <p className="lead">The only itinerary with published accommodation. On every other route, the hotels are confirmed in writing before you pay.</p>
          </div>
          <Board items={GRAND_STAYS.map((s) => ({ k: `${s.city} · ${s.nights} ${s.nights === 1 ? "night" : "nights"}`, v: s.property }))} />
        </div>
      </section>

      <section className="field" aria-labelledby="inc-h">
        <div className="wrap split split--even">
          <div className="stack">
            <Sign id="inc-h" size="l" text="What the price covers." />
            <Board tone="white" items={[{ k: "Included", v: GRAND_INCLUDED.join(" · ") }, { k: "Not included", v: GRAND_EXCLUDED.join(" · ") }]} />
          </div>
          <div className="stack">
            <Sign size="l" text="Before you go." />
            <Board tone="white" items={[...GRAND_PRACTICAL.map((p) => ({ k: p.label, v: p.value })), { k: "Best seasons", v: `${GT.bestSeasons}. ${GT.seasonsCopy}` }]} />
          </div>
        </div>
      </section>

      <section className="field" aria-labelledby="q-h" style={{ paddingTop: 0 }}>
        <div className="wrap split">
          <div className="shead">
            <Sign id="q-h" size="l" text="The questions people ask." />
          </div>
          <div>
            <Faq items={GRAND_FAQ} />
            <Words from={[GT.subtitle, ...GRAND_DAYS.map((d) => d.body)]} />
          </div>
        </div>
      </section>

      <section className="field field--cobalt on-dark" aria-labelledby="close-h">
        <div className="wrap stack">
          <Sign id="close-h" size="xl" text="Twelve days. One driver. One price." />
          <div className="row">
            <Btn href={quoteHref("the-grand-traverse")} kind="saffron" arrow>
              Hold my place
            </Btn>
            <Btn href="/customize" kind="white">
              Same route, my dates
            </Btn>
            <WhatsApp text={wa} />
          </div>
        </div>
      </section>
    </>
  );
}
