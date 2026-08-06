import type { Metadata } from "next";
import Link from "next/link";
import { BRAND, SITE_URL } from "@/data/site";
import { GRAND_TRAVERSE } from "@/data/grand-traverse";
import { coverage } from "@/lib/catalogue";
import { CoverageMeter } from "@/components/wall/Wall";

export const metadata: Metadata = {
  title: "Who we are",
  description:
    "The people behind Moroccan Mirage — who drives, who guides, which vehicles, and exactly how booking and payment work.",
  alternates: { canonical: "/about" },
};

/**
 * A visible gap. Everything on this page that only the client can supply is drawn
 * as an explicit, styled placeholder rather than filled with plausible copy —
 * inventing a founder's name or a licence number on a page whose entire job is
 * trust would be the worst possible thing to fake.
 */
function Awaiting({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="awaiting">
      <span className="awaiting__l">Awaiting client — {label}</span>
      <p>{children}</p>
    </div>
  );
}

export default function AboutPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: BRAND.name,
    url: `${SITE_URL}/about`,
    telephone: BRAND.phone,
    email: BRAND.email,
    foundingDate: "2018",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Marrakech",
      addressCountry: "MA",
    },
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="mx-auto max-w-[1220px] px-6 pt-28 pb-16 lg:px-12 md:pt-36">
        <p className="tile__eyebrow !text-[10.5px] !tracking-[0.30em]">
          <span aria-hidden className="tile__star">
            ✦
          </span>
          {BRAND.city} — {BRAND.est}
        </p>
        <h1 className="font-display mt-5 max-w-[16ch] text-[clamp(2.2rem,5.4vw,3.8rem)] leading-[1.03] font-light text-bone">
          Who you are actually <span className="italic text-amber">travelling with</span>
        </h1>
        <p className="mt-7 max-w-[58ch] text-[16px] leading-[1.8] text-muted">
          You are about to send money to a company in another country. You should know exactly who
          receives it, who meets you at the airport, and what happens if something goes wrong. This
          page exists to answer that before you have to ask.
        </p>
      </section>

      {/* ── The people ── */}
      <section className="border-t border-bone/[0.07] bg-abyss">
        <div className="mx-auto max-w-[1220px] px-6 py-20 lg:px-12 md:py-24">
          <h2 className="font-display text-[clamp(1.5rem,3vw,2.2rem)] font-light text-bone">
            The people
          </h2>

          <div className="mt-9 grid gap-6 md:grid-cols-3">
            <Awaiting label="founder">
              A photograph and a short biography of the founder, in his own name. Who he is, why he
              started in 2018, and what he still does personally on every trip. This is the single
              most valuable thing missing from the site.
            </Awaiting>
            <Awaiting label="team & drivers">
              Names, photographs and languages spoken for the drivers and guides guests will
              actually meet. The site promises “multilingual professionals who know every road” —
              this is where that stops being a claim.
            </Awaiting>
            <Awaiting label="licensed guides">
              Which guides are state-licensed, and their licence numbers. Morocco requires a licence
              for guiding inside the medinas; saying so plainly is a competitive advantage over
              operators who quietly use unlicensed guides.
            </Awaiting>
          </div>
        </div>
      </section>

      {/* ── The company ── */}
      <section className="mx-auto max-w-[1220px] px-6 py-20 lg:px-12 md:py-24">
        <h2 className="font-display text-[clamp(1.5rem,3vw,2.2rem)] font-light text-bone">
          The company
        </h2>
        <p className="mt-5 max-w-[58ch] text-[15.5px] leading-[1.8] text-muted">
          Anyone can build a travel website. What separates a real operator from a lookalike is a
          registration number that can be checked, an address that exists, and an insurer.
        </p>

        <div className="mt-9 grid gap-6 md:grid-cols-2">
          <Awaiting label="registration & licence">
            Registered company name, RC / ICE number, and the Moroccan tourism licence
            (<span className="text-bone">autorisation d’agence de voyages</span>). These are
            verifiable by any traveller who cares to check, which is exactly the point.
          </Awaiting>
          <Awaiting label="registered address">
            The street address in Marrakech. “Marrakech, Morocco” is currently the most specific
            thing the site says about where the company is.
          </Awaiting>
          <Awaiting label="insurance">
            Public liability and passenger insurance, and the insurer’s name.
          </Awaiting>
          <Awaiting label="the fleet">
            Photographs of the actual vehicles — the site names a Mercedes V-Class, a Range Rover
            and an Audi Q7 and shows none of them — with plate-level maintenance and age.
          </Awaiting>
        </div>
      </section>

      {/* ── Booking & payment ── */}
      <section id="booking" className="border-t border-bone/[0.07] bg-abyss scroll-mt-24">
        <div className="mx-auto max-w-[1220px] px-6 py-20 lg:px-12 md:py-24">
          <h2 className="font-display text-[clamp(1.5rem,3vw,2.2rem)] font-light text-bone">
            How booking and payment work
          </h2>

          <ol className="mt-9 grid gap-px border border-gold bg-gold md:grid-cols-3">
            {[
              {
                n: "01",
                t: "You enquire",
                d: "Tell us the dates, the group and roughly what you want. We reply within 24 hours with a written itinerary and a price.",
              },
              {
                n: "02",
                t: "You confirm",
                d: GRAND_TRAVERSE.quotation.payment,
              },
              {
                n: "03",
                t: "You travel",
                d: "We meet you at arrivals. One driver stays with you for the whole route — you are not handed between operators.",
              },
            ].map((s) => (
              <li key={s.n} className="bg-panel p-7">
                <span className="mono-note !text-amber">{s.n}</span>
                <h3 className="font-display mt-4 text-[1.25rem] font-light text-bone">{s.t}</h3>
                <p className="mt-3 text-[14.5px] leading-[1.7] text-muted">{s.d}</p>
              </li>
            ))}
          </ol>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <Awaiting label="balance & cancellation">
              When the remaining 70% is due, and the cancellation and refund terms at each stage.
              The deposit terms are published; the rest is not, and a buyer will ask before wiring
              money.
            </Awaiting>
            <Awaiting label="travel insurance policy">
              Whether travel insurance is required or recommended, and what it must cover.
            </Awaiting>
          </div>

          <p className="mono-note mt-8 !normal-case !tracking-[0.06em] text-faint">
            Only the Grand Traverse carries a published price. Every other itinerary is quoted on
            enquiry, because the routes are private and priced to the group.{" "}
            <Link href="/contact" className="text-gold underline underline-offset-4">
              Ask for a quote →
            </Link>
          </p>
        </div>
      </section>

      {/* ── What we don't claim ── */}
      <section className="mx-auto max-w-[1220px] px-6 py-20 lg:px-12 md:py-24">
        <h2 className="font-display text-[clamp(1.5rem,3vw,2.2rem)] font-light text-bone">
          What we don’t claim
        </h2>
        <p className="mt-5 max-w-[60ch] text-[15.5px] leading-[1.8] text-muted">
          This site used to display client counts, trip counts and a satisfaction rate. None of
          them could be verified, so they were removed rather than restyled. It also showed three
          testimonials from people who did not exist; those are gone too. When we have real reviews
          on a platform you can check for yourself, we will link to them instead of retyping them.
        </p>
        <p className="mt-6 max-w-[60ch] text-[15.5px] leading-[1.8] text-muted">
          The photography is being replaced the same way. Every image still awaiting a real
          photograph is marked <span className="text-bone">Placeholder</span> where it appears, and
          the meter below reports exactly how far that has got.
        </p>

        <div className="mt-10">
          <CoverageMeter metrics={coverage()} />
        </div>
      </section>
    </main>
  );
}
