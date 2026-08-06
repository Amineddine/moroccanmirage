import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/data/site";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "What Moroccan Mirage collects when you enquire, where it goes, how long it is kept, and how to have it deleted.",
  alternates: { canonical: "/privacy" },
};

/**
 * Written against what the code actually does. The enquiry forms post from the
 * browser to FormSubmit, which relays to a mailbox — so that is what this says,
 * rather than boilerplate about "our servers", which we do not have.
 */
export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-[760px] px-6 pt-28 pb-24 lg:px-12 md:pt-36 md:pb-32">
      <p className="tile__eyebrow !text-[10.5px] !tracking-[0.30em]">
        <span aria-hidden className="tile__star">
          ✦
        </span>
        Legal
      </p>
      <h1 className="font-display mt-5 text-[clamp(2rem,4.6vw,3.2rem)] leading-[1.05] font-light text-bone">
        Privacy
      </h1>
      <p className="mono-note mt-5">Last updated 6 August 2026</p>

      <div className="prose-mm mt-12">
        <h2>What we collect</h2>
        <p>
          Only what you type into an enquiry form: your name, email address, and optionally a phone
          or WhatsApp number, your travel dates, group size and whatever you write in the message
          field. We do not ask for payment details on this website.
        </p>

        <h2>Where it goes</h2>
        <p>
          When you submit an enquiry, your browser sends it directly to{" "}
          <a href="https://formsubmit.co" rel="noopener noreferrer" target="_blank">
            FormSubmit
          </a>
          , a third-party form relay, which forwards it by email to our inbox. The submission
          passes through FormSubmit&rsquo;s systems in transit. It is not stored in a database on
          this website, because this website does not have one.
        </p>

        <h2>How long we keep it</h2>
        <p>
          Enquiry emails are kept in our mailbox for as long as we are corresponding with you and
          for up to 24 months afterwards, so we can answer questions about a past trip. Ask us to
          delete it sooner and we will.
        </p>

        <h2>Cookies and analytics</h2>
        <p>
          This website sets no cookies of its own and runs no advertising or analytics trackers.
          Nothing here follows you to other sites.
        </p>

        <h2>Your rights</h2>
        <p>
          If you are in the UK or the EEA you have the right to ask what we hold about you, to have
          it corrected, and to have it deleted. Write to{" "}
          <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a> and we will respond within 30 days.
        </p>

        <h2>Who we are</h2>
        <p>
          {BRAND.name}, {BRAND.city}. Contact:{" "}
          <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a> ·{" "}
          <a href={BRAND.phoneHref}>{BRAND.phone}</a>.
        </p>

        <div className="awaiting mt-8">
          <span className="awaiting__l">Awaiting client — data controller details</span>
          <p>
            The registered company name, registration number and postal address of the data
            controller belong in this section. A privacy notice that cannot name the controller is
            incomplete under UK and EU law. See <Link href="/about">About</Link>.
          </p>
        </div>
      </div>
    </main>
  );
}
