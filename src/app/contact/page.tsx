import type { Metadata } from "next";
import Link from "next/link";
import { Plane, Eyebrow, PlaneTitle, Blurb, Ledger, Opening } from "@/components/plane/Plane";
import ContactClient from "@/components/contact/ContactClient";
import { BRAND, SITE_URL } from "@/data/site";
import { GRAND_TRAVERSE } from "@/data/grand-traverse";

export const metadata: Metadata = {
  title: "Get a quote",
  description:
    "Tell us your dates, your group and roughly what you want to see. We reply within 24 hours with a written day-by-day plan and a price. No payment is taken on this website.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    url: `${SITE_URL}/contact`,
    mainEntity: {
      "@type": "TravelAgency",
      name: BRAND.name,
      telephone: BRAND.phone,
      email: BRAND.email,
      address: { "@type": "PostalAddress", addressLocality: "Marrakech", addressCountry: "MA" },
    },
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="it-head">
        <Plane>
          <Eyebrow>{BRAND.city} — we reply within 24 hours</Eyebrow>
          <PlaneTitle as="h1">Get a price for your trip</PlaneTitle>
          <Blurb>
            Tell us your dates, how many of you there are, and roughly what you want to see. What
            comes back is a written day-by-day plan with a price on it — not a brochure, and not a
            sales call. We are on Morocco time (UTC+1), so a message sent from the US overnight is
            usually answered by your morning.
          </Blurb>
          <Ledger
            entries={[
              { label: "Phone / WhatsApp", value: BRAND.phone },
              { label: "Email", value: BRAND.email },
              { label: "To hold dates", value: "30% deposit by bank transfer" },
              { label: "To pay now", value: "Nothing" },
            ]}
          />
        </Plane>
        <Opening
          src="/ESSAOUIRA.jpg"
          alt="The sea ramparts of Essaouira above the Atlantic"
          caption="Essaouira — the Atlantic end of most routes"
          priority
        />
      </header>

      <div className="pair pair--alt">
        <div className="plane">
          <ContactClient />
        </div>
      </div>

      <Plane>
        <Eyebrow>Before you write</Eyebrow>
        <PlaneTitle as="h2">Two things that speed this up</PlaneTitle>
        <Blurb>
          If you know roughly how long you have and which airport you fly into, the six-question
          planner sends us a shortlist along with your message — and what comes back is a real plan
          rather than a request for more detail.
        </Blurb>
        <Ledger
          entries={[
            { label: "Our one set price", value: `${GRAND_TRAVERSE.name} — US$${GRAND_TRAVERSE.priceFrom.toLocaleString("en-US")} per person` },
            { label: "Everything else", value: "Priced for your group" },
          ]}
        />
        <p className="rise cta-row">
          <Link href="/customize" className="plane__cta">Answer the six questions</Link>
          <Link href="/tours" className="plane__cta">See all 23 trips</Link>
        </p>
      </Plane>
    </main>
  );
}
