"use client";

import Link from "next/link";
import { useState } from "react";
import { sendInquiry } from "@/lib/inquiry";
import { CITY_META, CITY_IDS } from "@/data/tours";

/**
 * The enquiry form. Delivery is unchanged — `sendInquiry` posts client-side to
 * FormSubmit, because FormSubmit blocks data-centre IPs and a server relay always
 * fails. Only the presentation moved onto the plane system.
 */
export default function ContactClient() {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    const res = await sendInquiry({
      subject: `Enquiry — ${String(fd.get("name") ?? "")}`,
      name: String(fd.get("name") ?? ""),
      email: String(fd.get("email") ?? ""),
      whatsapp: String(fd.get("whatsapp") ?? ""),
      guests: String(fd.get("guests") ?? ""),
      arrivalCity: String(fd.get("arrivalCity") ?? ""),
      dates: String(fd.get("dates") ?? ""),
      message: String(fd.get("message") ?? ""),
      botcheck: String(fd.get("botcheck") ?? ""),
    });
    setSending(false);
    if (res.success) setSent(true);
    else setError(res.error ?? "Something went wrong. Please try again.");
  }

  if (sent) {
    return (
      <>
        <p className="plane__eyebrow"><i aria-hidden>✦</i> Sent</p>
        <h2 className="plane__title">We have it</h2>
        <p className="plane__blurb">
          We answer every enquiry within 24 hours, with a written itinerary and a price. If it is
          urgent, {BRANDLESS_PHONE_HINT}
        </p>
        <p><Link href="/tours" className="plane__cta">Browse while you wait</Link></p>
      </>
    );
  }

  return (
    <form className="flow__form" style={{ marginTop: 0, borderTop: 0, paddingTop: 0 }} onSubmit={submit}>
      <p className="plane__eyebrow"><i aria-hidden>✦</i> Enquiry</p>
      <h2 className="plane__sub">Send us the outline</h2>

      <input type="text" name="botcheck" tabIndex={-1} autoComplete="off" className="hp" aria-hidden />

      <div className="flow__fields">
        <label>Name *<input name="name" required autoComplete="name" /></label>
        <label>Email *<input name="email" type="email" required autoComplete="email" /></label>
        <label>Phone / WhatsApp<input name="whatsapp" autoComplete="tel" /></label>
        <label>Number of guests<input name="guests" inputMode="numeric" /></label>
        <label>
          Where you land
          <select name="arrivalCity" defaultValue="">
            <option value="">Not sure yet</option>
            {CITY_IDS.map((c) => (
              <option key={c} value={CITY_META[c].name}>{CITY_META[c].name}</option>
            ))}
          </select>
        </label>
        <label>Travel dates<input name="dates" placeholder="e.g. April 2027, 10 days" /></label>
      </div>

      <label className="flow__msg">
        What you have in mind
        <textarea
          name="message"
          rows={5}
          placeholder="Which places matter most, the pace you want, anything we should plan around…"
        />
      </label>

      {error && <p className="flow__err">{error}</p>}

      <button type="submit" className="plane__cta" disabled={sending}>
        {sending ? "Sending…" : "Send enquiry"}
      </button>
      <p className="flow__note">
        No payment now, and no mailing list — we only reply to what you asked.
      </p>
    </form>
  );
}

const BRANDLESS_PHONE_HINT = "call or WhatsApp the number above and you will get a person.";
