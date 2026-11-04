"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { sendInquiry } from "@/lib/inquiry";
import { whatsapp } from "@/lib/contact";
import { CITY_META, CITY_IDS } from "@/data/tours";

/**
 * The quote form. Delivery is unchanged: `sendInquiry` posts to FormSubmit
 * from the browser. Arriving from a trip page (?trip=…) pre-fills which trip
 * this is about. If sending fails, the same message goes by WhatsApp in one tap.
 */
export default function ContactForm({ trips }: { trips: Record<string, string> }) {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const [trip, setTrip] = useState("");
  const [draft, setDraft] = useState("");

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("trip");
    if (t && trips[t]) setTrip(trips[t]);
  }, [trips]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    setError(null);
    const fd = new FormData(e.currentTarget);
    const msg = String(fd.get("message") ?? "");
    setDraft(`Hello, I'd like a price${trip ? ` for ${trip}` : ""}. ${String(fd.get("dates") ?? "")} ${msg}`.trim());
    const res = await sendInquiry({
      subject: `Enquiry${trip ? ` — ${trip}` : ""} — ${String(fd.get("name") ?? "")}`,
      name: String(fd.get("name") ?? ""),
      email: String(fd.get("email") ?? ""),
      whatsapp: String(fd.get("whatsapp") ?? ""),
      guests: String(fd.get("guests") ?? ""),
      arrivalCity: String(fd.get("arrivalCity") ?? ""),
      dates: String(fd.get("dates") ?? ""),
      trip: trip || "not specified",
      message: msg,
      botcheck: String(fd.get("botcheck") ?? ""),
    });
    if (res.success) setState("sent");
    else {
      setState("idle");
      setError(res.error ?? "Something went wrong.");
    }
  }

  if (state === "sent") {
    return (
      <div className="sent" role="status">
        <h2 className="sign sign--l" data-shade="We have it." tabIndex={-1}>
          We have it.
        </h2>
        <p className="lead">A written day-by-day plan and a price, within 24 hours. If it is urgent, WhatsApp us and you will get a person, not a queue.</p>
        <div className="row">
          <Link href="/tours" className="btn">
            Browse while you wait
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={submit}>
      <input type="text" name="botcheck" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
      {trip && (
        <p className="board board--saffron" style={{ fontWeight: 700 }}>
          About: {trip}{" "}
          <button type="button" className="go" style={{ border: 0, background: "none", cursor: "pointer", padding: 0, font: "inherit", marginLeft: 8 }} onClick={() => setTrip("")}>
            Not this one
          </button>
        </p>
      )}
      <div className="form__grid">
        <label>
          Name (required)
          <input name="name" required autoComplete="name" />
        </label>
        <label>
          Email (required)
          <input name="email" type="email" required autoComplete="email" />
        </label>
        <label>
          Phone or WhatsApp
          <input name="whatsapp" type="tel" autoComplete="tel" inputMode="tel" />
        </label>
        <label>
          How many travelling
          <input name="guests" inputMode="numeric" />
        </label>
        <label>
          Which airport you fly into
          <select name="arrivalCity" defaultValue="">
            <option value="">Not sure yet</option>
            {CITY_IDS.map((c) => (
              <option key={c} value={CITY_META[c].name}>
                {CITY_META[c].name}
              </option>
            ))}
          </select>
        </label>
        <label>
          When, and for how long
          <input name="dates" placeholder="e.g. two weeks in April 2027" />
        </label>
      </div>
      <label>
        What you have in mind
        <textarea name="message" rows={5} placeholder="The places you most want to see, the pace you want, anything to plan around: anniversaries, mobility, food…" />
      </label>
      {error && (
        <div className="form__err" role="alert">
          <span>{error} Nothing is lost: send the same message on WhatsApp instead.</span>
          <a href={whatsapp(draft)} target="_blank" rel="noopener noreferrer">
            Send it on WhatsApp
          </a>
        </div>
      )}
      <div className="row">
        <button type="submit" className="btn" disabled={state === "sending"}>
          {state === "sending" ? "Sending…" : "Send for a price"}
        </button>
      </div>
      <p className="form__note">No payment and no mailing list. We only reply to what you asked, usually within 24 hours.</p>
    </form>
  );
}
