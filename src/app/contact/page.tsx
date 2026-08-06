import type { Metadata } from "next";
import Link from "next/link";
import { Plane, Eyebrow, PlaneTitle, Blurb, Ledger, Opening } from "@/components/plane/Plane";
import ContactClient from "@/components/contact/ContactClient";
import { BRAND, SITE_URL } from "@/data/site";
import { GRAND_TRAVERSE } from "@/data/grand-traverse";

export const metadata: Metadata = {
  title: "Enquire",
  description:
    "Tell us the dates, the group and roughly what you want. We reply within 24 hours with a written itinerary and a price.",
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

      <div className="pair">
        <Plane>
          <Eyebrow>{BRAND.city} — replies within 24 hours</Eyebrow>
          <PlaneTitle as="h1">Tell us what you want</PlaneTitle>
          <Blurb>
            Dates, group, and roughly what you have in mind. We come back with a written itinerary
            and a price — not a brochure and not a sales call.
          </Blurb>
          <Ledger
            entries={[
              { label: "Phone / WhatsApp", value: BRAND.phone },
              { label: "Email", value: BRAND.email },
              { label: "Deposit", value: "30% by bank transfer, on confirmation" },
              { label: "Payment now", value: "none" },
            ]}
          />
        </Plane>
        <Opening
          src="/ESSAOUIRA.jpg"
          alt="The sea ramparts of Essaouira above the Atlantic"
          caption="Essaouira — the Atlantic end of most routes"
          priority
        />
      </div>

      <div className="pair pair--alt">
        <div className="plane">
          <ContactClient />
        </div>
      </div>

      <Plane>
        <Eyebrow>Before you write</Eyebrow>
        <PlaneTitle as="h2">Two things that speed this up</PlaneTitle>
        <Blurb>
          If you already know roughly how long you have and where you land, the planning flow asks
          six questions and sends us a shortlist with your enquiry — the reply comes back as a real
          proposal rather than a request for more detail.
        </Blurb>
        <Ledger
          entries={[
            { label: "Only published price", value: `${GRAND_TRAVERSE.name} — $${GRAND_TRAVERSE.priceFrom.toLocaleString("en-US")} pp` },
            { label: "Everything else", value: "Quoted to your group" },
          ]}
        />
        <p className="rise" style={{ display: "flex", flexWrap: "wrap", gap: "14px" }}>
          <Link href="/customize" className="plane__cta">Use the planning flow</Link>
          <Link href="/tours" className="plane__cta">Browse itineraries</Link>
        </p>
      </Plane>
    </main>
  );
}
