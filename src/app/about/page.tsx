import type { Metadata } from "next";
import Link from "next/link";
import { Plane, Eyebrow, PlaneTitle, Blurb, Ledger, Opening } from "@/components/plane/Plane";
import { CoverageMeter } from "@/components/plane/CoverageMeter";
import { coverage } from "@/lib/catalogue";
import { BRAND, SITE_URL } from "@/data/site";
import { GRAND_TRAVERSE } from "@/data/grand-traverse";

export const metadata: Metadata = {
  title: "Who we are",
  description:
    "The people behind Moroccan Mirage — who drives, who guides, which vehicles, and exactly how booking and payment work.",
  alternates: { canonical: "/about" },
};

/**
 * Everything only the client can supply is drawn as an explicit placeholder rather
 * than filled with plausible copy. Inventing a founder's name or a licence number
 * on the one page whose job is trust would be the worst possible thing to fake.
 */
function Awaiting({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="awaiting rise">
      <span className="awaiting__l">Awaiting client — {label}</span>
      <p>{children}</p>
    </div>
  );
}

export default function AboutPage() {
  const metrics = coverage().filter((m) => m.label !== "Real photographs");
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

      <div className="pair">
        <Plane>
          <Eyebrow>{BRAND.city} — {BRAND.est}</Eyebrow>
          <PlaneTitle as="h1">Who you are actually travelling with</PlaneTitle>
          <Blurb>
            You are about to send money to a company in another country. You should know exactly
            who receives it, who meets you at the airport, and what happens if something goes
            wrong. This page answers that before you have to ask.
          </Blurb>
          <Ledger
            entries={[
              { label: "Based", value: "Marrakech, Morocco" },
              { label: "Operating since", value: "2018" },
              { label: "Registration", value: "not yet published", missing: true },
              { label: "Licence", value: "not yet published", missing: true },
            ]}
          />
        </Plane>
        <Opening
          src="/marrakech tour 2.jpg"
          alt="The rooftops of Marrakech with the snow-capped High Atlas behind"
          caption="Marrakech — where the company is based"
          priority
        />
      </div>

      <Plane alt>
        <Eyebrow>The people</Eyebrow>
        <PlaneTitle as="h2">Names, not job titles</PlaneTitle>
        <Awaiting label="founder">
          A photograph and short biography of the founder, in his own name. Who he is, why he
          started in 2018, and what he still does personally on every trip. This is the single most
          valuable thing missing from the site.
        </Awaiting>
        <Awaiting label="team &amp; drivers">
          Names, photographs and languages spoken for the drivers and guides guests actually meet.
          The site promises multilingual professionals who know every road — this is where that
          stops being a claim.
        </Awaiting>
        <Awaiting label="licensed guides">
          Which guides are state-licensed, and their licence numbers. Morocco requires a licence to
          guide inside the medinas; saying so plainly beats operators who quietly use unlicensed guides.
        </Awaiting>
      </Plane>

      <Plane>
        <Eyebrow>The company</Eyebrow>
        <PlaneTitle as="h2">Things you can check</PlaneTitle>
        <Blurb>
          Anyone can build a travel website. What separates a real operator from a lookalike is a
          registration number that can be verified, an address that exists, and an insurer.
        </Blurb>
        <Awaiting label="registration &amp; licence">
          Registered company name, RC / ICE number, and the Moroccan tourism licence. All verifiable
          by any traveller who cares to check, which is the point.
        </Awaiting>
        <Awaiting label="registered address &amp; insurance">
          The street address in Marrakech, and public liability and passenger insurance with the
          insurer named. &ldquo;Marrakech, Morocco&rdquo; is currently the most specific thing the
          site says about where the company is.
        </Awaiting>
        <Awaiting label="the fleet">
          Photographs of the actual vehicles. The site names a Mercedes V-Class, a Range Rover and
          an Audi Q7 and shows none of them.
        </Awaiting>
      </Plane>

      <Plane alt>
        <span id="booking" style={{scrollMarginTop:"120px"}} />
        <Eyebrow>How booking works</Eyebrow>
        <PlaneTitle as="h2">Three steps, and what secures a date</PlaneTitle>
        <Ledger
          entries={[
            { label: "01 · You enquire", value: "Written itinerary and a price within 24 hours" },
            { label: "02 · You confirm", value: "30% deposit by bank transfer" },
            { label: "03 · You travel", value: "One driver for the whole route" },
          ]}
        />
        <Blurb>{GRAND_TRAVERSE.quotation.payment}</Blurb>
        <Awaiting label="balance &amp; cancellation">
          When the remaining 70% falls due, and the cancellation and refund terms at each stage.
          The deposit terms are published; the rest are not, and a buyer will ask before wiring money.
        </Awaiting>
        <p className="rise" style={{ display: "flex", flexWrap: "wrap", gap: "14px" }}>
          <Link href="/terms" className="plane__cta">
            Booking terms
          </Link>
          <Link href="/contact" className="plane__cta">
            Enquire
          </Link>
        </p>
      </Plane>

      <Plane>
        <Eyebrow>The honest state of it</Eyebrow>
        <PlaneTitle as="h2">What we have and haven&rsquo;t documented</PlaneTitle>
        <Blurb>
          Photography still awaiting a real image is marked <strong>Placeholder</strong> wherever it
          appears. The meter reports how far the rest has got, and it stays after launch.
        </Blurb>
        <div className="rise" style={{ maxWidth: "760px" }}>
          <CoverageMeter metrics={metrics} />
        </div>
      </Plane>
    </main>
  );
}
