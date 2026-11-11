import type { Metadata } from "next";
import type { CSSProperties } from "react";
import ContactForm from "@/components/fs/ContactForm";
import { Hero } from "@/components/lime/Ui";
import { photo } from "@/lib/photos";
import Sign from "@/components/fs/Sign";
import { Board, Crumbs, JsonLd } from "@/components/fs/Blocks";
import { Btn, WhatsApp } from "@/components/fs/Btn";
import { BRAND, SITE_URL } from "@/data/site";
import { TOURS, CITY_META } from "@/data/tours";
import { EXCURSIONS } from "@/data/excursions";
import { GRAND_TRAVERSE } from "@/data/grand-traverse";
import { TRIP_NAMES } from "@/data/names";

export const metadata: Metadata = {
  title: "Get a price for your trip",
  description:
    "Tell us your dates, your group and what you want to see. A written day-by-day plan and a price within 24 hours. Nothing is paid on this website.",
  alternates: { canonical: "/contact" },
};

/** The form is the page: it starts above the fold, with the human ways in beside it. */
export default function ContactPage() {
  const trips: Record<string, string> = { "the-grand-traverse": `${GRAND_TRAVERSE.name} (${GRAND_TRAVERSE.dates})` };
  for (const t of TOURS) trips[t.id] = `${TRIP_NAMES[t.id] ?? t.title} — ${t.days} days from ${CITY_META[t.city].name}`;
  for (const e of EXCURSIONS) trips[e.id] = `Day trip: ${e.title}`;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          url: `${SITE_URL}/contact`,
          mainEntity: { "@id": `${SITE_URL}/#agency` },
        }}
      />
      <Hero p={photo("/marrakech tour 2.jpg")!} short quick caption="Marrakech and the High Atlas, where we are based">
        <p className="t-label" style={{ "--o": 0 } as CSSProperties}>
          Get a price for your Morocco journey
        </p>
        <p className="t-hero" style={{ "--o": 1 } as CSSProperties}>
          Written to you, from Marrakech
        </p>
      </Hero>
      <section className="field field--tight" aria-labelledby="c-h1" style={{ paddingTop: "clamp(28px, 4vw, 56px)" }}>
        <div className="wrap">
          <div className="crumbs-left">
            <Crumbs items={[{ name: "Get my price", href: "/contact" }]} />
          </div>
          <div className="split" style={{ marginTop: "var(--sp-3)" }}>
            <div className="stack">
              <h1 id="c-h1">
                <span className="label" style={{ display: "block", marginBottom: 14 }}>
                  Get a price for your Morocco trip
                </span>
                <Sign as="span" size="l" text="Your plan and price in 24 hours." />
              </h1>
              <p className="lead">Not a brochure, not a sales call: a written day-by-day plan with a price on it. We are on Morocco time, so a message sent from the US at night is usually answered by your morning.</p>
              <Board
                items={[
                  { k: "WhatsApp or call", v: <a href={BRAND.phoneHref}>{BRAND.phone}</a> },
                  { k: "Email", v: <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a> },
                  { k: "To hold dates", v: "A 30% deposit by bank transfer, once the plan is in writing" },
                  { k: "To pay now", v: "Nothing" },
                ]}
              />
              <div className="row">
                <WhatsApp text="Hello, I'd like a price for a private Morocco trip." />
                <Btn href="/customize" kind="cobalt">
                  Answer six questions instead
                </Btn>
              </div>
            </div>
            <ContactForm trips={trips} />
          </div>
        </div>
      </section>
    </>
  );
}
