import type { Metadata } from "next";
import Link from "next/link";
import { Plane, Eyebrow, PlaneTitle, Blurb, Ledger, Opening } from "@/components/plane/Plane";
import { BRAND, SITE_URL } from "@/data/site";
import { GRAND_TRAVERSE } from "@/data/grand-traverse";
import { TOURS } from "@/data/tours";
import { PLACES } from "@/data/places";

export const metadata: Metadata = {
  title: "Who you travel with",
  description:
    "A small operator in Marrakech running private, chauffeured trips across Morocco since 2018 — how we work, who drives you, and exactly how booking and payment go.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: BRAND.name,
    url: `${SITE_URL}/about`,
    telephone: BRAND.phone,
    email: BRAND.email,
    foundingDate: "2018",
    address: { "@type": "PostalAddress", addressLocality: "Marrakech", addressCountry: "MA" },
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="it-head">
        <Plane>
          <Eyebrow>
            {BRAND.city} — {BRAND.est}
          </Eyebrow>
          <PlaneTitle as="h1">Who you are travelling with</PlaneTitle>
          <Blurb>
            We have run private trips across Morocco, out of Marrakech, since 2018. The same driver
            stays with you from the airport to your last day — you are never handed between local
            operators city by city, which is the thing that usually goes wrong on a trip this long.
          </Blurb>
          <Ledger
            entries={[
              { label: "Based in", value: "Marrakech, Morocco" },
              { label: "Running since", value: "2018" },
              { label: "Trips", value: `${TOURS.length + 1} private routes` },
              { label: "Places we reach", value: `${PLACES.length} across the country` },
            ]}
          />
        </Plane>
        <Opening
          src="/marrakech tour 2.jpg"
          alt="The rooftops of Marrakech with the snow-capped High Atlas behind"
          caption="Marrakech — where we are based"
          priority
        />
      </header>

      <Plane alt>
        <Eyebrow>How we work</Eyebrow>
        <PlaneTitle as="h2">One driver, the whole way</PlaneTitle>
        <Blurb>
          The same driver stays with you from arrivals to departure. It costs more than handing you
          between city agents, and it is the thing guests notice most — someone who knows where you
          have already been, what you liked, and how you want the day paced.
        </Blurb>
        <Ledger
          entries={[
            { label: "Vehicles", value: "Private, air-conditioned, 4×4 or minivan" },
            { label: "Guides", value: "Licensed local guides in Fez & Marrakech" },
            { label: "Group size", value: "Two upward — the route is yours" },
            { label: "Airport", value: "Meet-and-greet on arrival and departure" },
          ]}
        />
      </Plane>

      <Plane>
        <span id="booking" className="anchor" />
        <Eyebrow>How booking works</Eyebrow>
        <PlaneTitle as="h2">Three steps, and what secures a date</PlaneTitle>
        <Ledger
          entries={[
            { label: "01 · You write in", value: "Written plan and a price within 24 hours" },
            { label: "02 · You confirm", value: "30% deposit by bank transfer" },
            { label: "03 · You travel", value: "One driver for the whole route" },
          ]}
        />
        <Blurb>{GRAND_TRAVERSE.quotation.payment}</Blurb>
        <Blurb>
          Every trip except The Grand Traverse is priced for your group, because the cost depends on
          your dates, how many of you there are and where you sleep. The Grand Traverse runs to set
          dates at a published US${GRAND_TRAVERSE.priceFrom.toLocaleString("en-US")} per person.
        </Blurb>
        <p className="rise cta-row">
          <Link href="/terms" className="plane__cta">
            Booking terms
          </Link>
          <Link href="/contact" className="plane__cta">
            Enquire
          </Link>
        </p>
      </Plane>

      <Plane alt>
        <Eyebrow>Where to start</Eyebrow>
        <PlaneTitle as="h2">Three ways in</PlaneTitle>
        <Blurb>
          Start from a place you already know you want to see, from a trip length that fits your
          time, or tell us what you have in mind and we will build the route around it.
        </Blurb>
        <p className="rise cta-row">
          <Link href="/places" className="plane__cta">
            Where we go
          </Link>
          <Link href="/tours" className="plane__cta">
            All 23 trips
          </Link>
          <Link href="/customize" className="plane__cta">
            Plan my trip
          </Link>
        </p>
      </Plane>
    </main>
  );
}
