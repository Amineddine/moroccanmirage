import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/data/site";
import { GRAND_TRAVERSE } from "@/data/grand-traverse";

export const metadata: Metadata = {
  title: "Terms",
  description:
    "Booking terms for Moroccan Mirage — how quotes work, what a deposit secures, and what is and is not included.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-[760px] px-6 pt-28 pb-24 lg:px-12 md:pt-36 md:pb-32">
      <p className="tile__eyebrow !text-[10.5px] !tracking-[0.30em]">
        <span aria-hidden className="tile__star">
          ✦
        </span>
        Legal
      </p>
      <h1 className="font-display mt-5 text-[clamp(2rem,4.6vw,3.2rem)] leading-[1.05] font-light text-bone">
        Booking terms
      </h1>
      <p className="mono-note mt-5">Last updated 6 August 2026</p>

      <div className="prose-mm mt-12">
        <h2>Quotes</h2>
        <p>
          Every itinerary except the Grand Traverse is private and quoted to your group, so the
          price depends on dates, party size and accommodation. A quote is confirmed in writing by
          email and holds for the period stated on it.
        </p>
        <p>
          The Grand Traverse is a fixed departure at a published price of $
          {GRAND_TRAVERSE.priceFrom.toLocaleString("en-US")} per person, {GRAND_TRAVERSE.priceNote}.
          That offer is valid before {GRAND_TRAVERSE.quotation.validBefore}.
        </p>

        <h2>Deposit and confirmation</h2>
        <p>{GRAND_TRAVERSE.quotation.payment}</p>
        <p>
          A booking is confirmed only once the deposit has cleared and we have sent you a written
          confirmation. Until then, dates and accommodation are not held.
        </p>

        <h2>What the price covers</h2>
        <p>
          Each itinerary page lists its inclusions and exclusions. Where an inclusion list is shared
          across several routes we say so on the page — read the specific itinerary rather than
          assuming, and ask us if anything is unclear before you pay.
        </p>

        <h2>Prices and changes</h2>
        <p>
          Prices are quoted in US dollars. Availability is confirmed at the time of booking, and
          rates can differ during peak season, festivals and public holidays. If something on your
          route becomes unavailable we will tell you and offer the nearest equivalent.
        </p>

        <h2>Insurance</h2>
        <p>
          You are responsible for your own travel insurance, including medical cover and
          cancellation. We strongly recommend arranging it when you pay your deposit.
        </p>

        <h2>Photography on this site</h2>
        <p>
          Some images are marked <span className="text-bone">Placeholder</span>. Those are
          illustrative and are being replaced with photographs of the actual locations. Where an
          image is marked, do not treat it as a photograph of the specific property or vehicle you
          will receive.
        </p>

        <h2>Contact</h2>
        <p>
          {BRAND.name}, {BRAND.city}. <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a> ·{" "}
          <a href={BRAND.phoneHref}>{BRAND.phone}</a>.
        </p>

        <div className="awaiting mt-8">
          <span className="awaiting__l">Awaiting client — cancellation, balance & liability</span>
          <p>
            When the remaining balance falls due, the cancellation and refund schedule at each
            stage, the governing law, and the registered entity these terms are made with. These
            are the clauses a traveller looks for before wiring a deposit, and they cannot be
            drafted without the client. See <Link href="/about">About</Link>.
          </p>
        </div>
      </div>
    </main>
  );
}
