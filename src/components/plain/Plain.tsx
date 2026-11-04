import Link from "next/link";
import { glossaryFor, STEPS } from "@/data/plain";

/**
 * The plain-English furniture: how booking works, what the words mean, and the
 * questions people actually write in with. Every answer here is taken from the
 * booking terms and the catalogue — nothing is asserted that the site cannot
 * back up elsewhere.
 */

export function Steps() {
  return (
    <ol className="steps listing">
      {STEPS.map((s) => (
        <li key={s.n} className="steps__step rise">
          <span className="steps__n" aria-hidden="true">{s.n}</span>
          <h3 className="steps__h">{s.h}</h3>
          <p className="steps__p">{s.p}</p>
        </li>
      ))}
    </ol>
  );
}

/** Four things that are true of every trip, said plainly. */
export function TrustRail() {
  return (
    <ul className="trust listing">
      <li><b>Private, never a group tour</b><span>Your party only, in your own vehicle</span></li>
      <li><b>One driver, start to finish</b><span>The same person from the airport to your last day</span></li>
      <li><b>Nothing to pay here</b><span>We send a written plan and a price first</span></li>
      <li><b>Running since 2018</b><span>Based in Marrakech, on these roads all year</span></li>
    </ul>
  );
}

/**
 * Explains the local words that appear on this page — once, at the foot, rather
 * than interrupting the copy with parentheses every time.
 */
export function Words({ from }: { from: (string | undefined | readonly string[])[] }) {
  const words = glossaryFor(...from);
  if (words.length === 0) return null;
  return (
    <section className="words" aria-label="Words on this page">
      <p className="words__k">Words on this page</p>
      <dl className="words__list">
        {words.map((w) => (
          <div key={w.term}>
            <dt>{w.term}</dt>
            <dd>{w.plain}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export type Qa = { q: string; a: string };

export function Faq({ items, id = "faq" }: { items: readonly Qa[]; id?: string }) {
  return (
    <dl className="faq rise" id={id}>
      {items.map((f) => (
        <div key={f.q}>
          <dt>{f.q}</dt>
          <dd>{f.a}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The questions we are actually asked, answered from the booking terms. */
export const SITE_FAQ: Qa[] = [
  {
    q: "Do I need a visa?",
    a: "Not for a holiday. US, UK, Australian, Canadian, Irish and New Zealand passport holders can enter Morocco visa-free for up to 90 days. Your passport must be valid for the whole stay, and you should always check your own government's current advice before you book — links are on this page.",
  },
  {
    q: "Is this a private trip or will I be with strangers?",
    a: "Private. Every route on this site is your party only, in your own vehicle, with your own driver. The only fixed-date departure is The Grand Traverse, and even that is run privately.",
  },
  {
    q: "What does it cost?",
    a: "Only The Grand Traverse has a published price: US$4,800 per person, which is final rather than a starting figure. Every other route is priced for your group, because the cost depends on your dates, how many of you there are and where you sleep. You get a written price before you pay anything.",
  },
  {
    q: "How do I pay, and when?",
    a: "Nothing is paid on this website. Once your itinerary is confirmed in writing, a 30% deposit by bank transfer secures the dates; we send the transfer details then.",
  },
  {
    q: "Are flights included?",
    a: "No. International flights are yours to book. Everything inside Morocco — the vehicle, the driver, the fuel, the airport pickup and drop-off — is included.",
  },
  {
    q: "When is the best time to come?",
    a: "March to May and September to November are the most comfortable, and spring adds the rose harvest in the Valley of Roses. Summer is hot inland and in the desert but fine on the coast and in the mountains; winter is crisp and clear, with snow possible in the High Atlas.",
  },
  {
    q: "How much of the day is spent driving?",
    a: "It varies by route, and every day on every itinerary page states its own driving time before you commit to it. Morocco is a big country — the day from Fes to the Sahara is the long one on most routes, and it is also the one people remember.",
  },
  {
    q: "Where will I sleep?",
    a: "The Grand Traverse names all nine properties on its page. On every other route the accommodation is chosen for your trip and confirmed in writing in your itinerary before you pay a deposit.",
  },
  {
    q: "Can you change a route, or build one from scratch?",
    a: "Yes — that is the normal case rather than the exception. Use the six-question planner, or write to us and describe the trip you want.",
  },
];

export function QuoteCta({ label = "Get a quote", secondary }: { label?: string; secondary?: { href: string; label: string } }) {
  return (
    <p className="cta-row rise">
      <Link href="/contact" className="plane__cta">
        {label}
      </Link>
      {secondary && (
        <Link href={secondary.href} className="plane__cta">
          {secondary.label}
        </Link>
      )}
    </p>
  );
}
