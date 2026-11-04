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
        <p className="plane__eyebrow"><i aria-hidden /> Sent</p>
        <h2 className="plane__title mirage">We have it</h2>
        <p className="plane__blurb">
          We answer every message within 24 hours, with a written day-by-day plan and a price. If it
          is urgent, {BRANDLESS_PHONE_HINT}
        </p>
        <p><Link href="/tours" className="plane__cta">Browse while you wait</Link></p>
      </>
    );
  }

  return (
    <form className="flow__form flow__form--flush" onSubmit={submit}>
      <p className="plane__eyebrow"><i aria-hidden /> Enquiry</p>
      <h2 className="plane__sub">Tell us about the trip</h2>

      <input type="text" name="botcheck" tabIndex={-1} autoComplete="off" className="hp" aria-hidden />

      <div className="flow__fields">
        <label>Name *<input name="name" required autoComplete="name" /></label>
        <label>Email *<input name="email" type="email" required autoComplete="email" /></label>
        <label>Phone / WhatsApp<input name="whatsapp" autoComplete="tel" /></label>
        <label>How many travelling<input name="guests" inputMode="numeric" /></label>
        <label>
          Which airport you fly into
          <select name="arrivalCity" defaultValue="">
            <option value="">Not sure yet</option>
            {CITY_IDS.map((c) => (
              <option key={c} value={CITY_META[c].name}>{CITY_META[c].name}</option>
            ))}
          </select>
        </label>
        <label>When, and for how long<input name="dates" placeholder="e.g. two weeks in April 2027" /></label>
      </div>

      <label className="flow__msg">
        What you have in mind
        <textarea
          name="message"
          rows={5}
          placeholder="The places you most want to see, the pace you want, anything we should plan around — anniversaries, mobility, food…"
        />
      </label>

      {error && <p className="flow__err">{error}</p>}

      <button type="submit" className="plane__cta" disabled={sending}>
        {sending ? "Sending…" : "Send this to Moroccan Mirage"}
      </button>
      <p className="flow__note">
        No payment, and no mailing list — we only reply to what you asked. Usually within 24 hours.
      </p>
    </form>
  );
}

const BRANDLESS_PHONE_HINT = "call or WhatsApp the number above and you will get a person, not a queue.";
