"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { sendInquiry } from "@/lib/inquiry";
import { CITY_META, CITY_IDS, TOURS, type CityId } from "@/data/tours";
import { REGIONS, type RegionId } from "@/data/places";

/**
 * A planning flow, not a form.
 *
 * Six real choices — how long, where you land, which regions, what pace, which
 * season, how many of you. As the answers accumulate, the panel beside them
 * narrows the actual catalogue to the itineraries that match, so the flow ends in
 * a genuine enquiry with a shortlist attached rather than a blank message box.
 *
 * Every figure comes from the catalogue. Nothing is invented, and no price is
 * implied — only the Grand Traverse has one.
 */

type Answers = {
  duration: string;
  from: string;
  regions: RegionId[];
  pace: string;
  season: string;
  party: string;
};

const DURATIONS = [
  { id: "3-5", label: "3–5 days", min: 3, max: 5, note: "A first taste — the desert or the north" },
  { id: "6-8", label: "6–8 days", min: 6, max: 8, note: "The classic loop, unhurried" },
  { id: "9-12", label: "9–12 days", min: 9, max: 12, note: "Coast, cities, Sahara and Atlas" },
  { id: "13-15", label: "13–15 days", min: 13, max: 15, note: "The whole country, strait to ocean" },
];

const PACES = [
  { id: "slow", label: "Slow", note: "Two nights in most places, short drives" },
  { id: "balanced", label: "Balanced", note: "A mix of moving days and settled ones" },
  { id: "full", label: "See everything", note: "Long, spectacular driving days" },
];

const SEASONS = [
  { id: "spring", label: "March – May", note: "Rose valley in bloom, comfortable everywhere" },
  { id: "summer", label: "June – August", note: "Hot inland; coast and mountains stay pleasant" },
  { id: "autumn", label: "September – November", note: "Clear desert skies, the busiest season" },
  { id: "winter", label: "December – February", note: "Crisp days, possible Atlas snow" },
];

const PARTIES = [
  { id: "2", label: "Two of us", note: "Saloon or 4×4" },
  { id: "3-4", label: "Three or four", note: "4×4" },
  { id: "5-7", label: "Five to seven", note: "Minivan" },
  { id: "8+", label: "Eight or more", note: "More than one vehicle" },
];

const STEPS = ["Duration", "Arrival", "Regions", "Pace", "Season", "Party", "Details"] as const;

export default function CustomizeClient({
  regionsByTrip,
}: {
  regionsByTrip: Record<string, RegionId[]>;
}) {
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState<"in" | "out">("in");

  /**
   * The one place the motion does more. A step does not swap — it hands off:
   * the outgoing options fall away downward while the incoming ones rise into
   * place, using the same easing and stagger as every opening on the site.
   * Under reduced motion the handoff is instant and nothing is lost.
   */
  const go = (next: number) => {
    if (next === step) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return setStep(next);
    setPhase("out");
    window.setTimeout(() => {
      setStep(next);
      setPhase("in");
    }, 260);
  };
  const [a, setA] = useState<Answers>({ duration: "", from: "", regions: [], pace: "", season: "", party: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** The live shortlist — the real catalogue, narrowed by the answers so far. */
  const matches = useMemo(
    () =>
      TOURS.filter((t) => {
        if (a.duration) {
          const d = DURATIONS.find((x) => x.id === a.duration);
          if (d && (t.days < d.min || t.days > d.max)) return false;
        }
        if (a.from && t.city !== a.from) return false;
        if (a.regions.length) {
          const rs = regionsByTrip[t.id] ?? [];
          if (!a.regions.every((r) => rs.includes(r))) return false;
        }
        return true;
      }),
    [a, regionsByTrip]
  );

  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => setA((p) => ({ ...p, [k]: v }));
  const toggleRegion = (r: RegionId) =>
    setA((p) => ({
      ...p,
      regions: p.regions.includes(r) ? p.regions.filter((x) => x !== r) : [...p.regions, r],
    }));

  const answered = [a.duration, a.from, a.regions.length ? "y" : "", a.pace, a.season, a.party, ""];

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    const res = await sendInquiry({
      subject: `Trip plan — ${a.duration || "any length"} from ${a.from ? CITY_META[a.from as CityId].name : "anywhere"}`,
      name: String(fd.get("name") ?? ""),
      email: String(fd.get("email") ?? ""),
      whatsapp: String(fd.get("whatsapp") ?? ""),
      arrival: String(fd.get("arrival") ?? ""),
      message: String(fd.get("message") ?? ""),
      botcheck: String(fd.get("botcheck") ?? ""),
      duration: DURATIONS.find((d) => d.id === a.duration)?.label ?? "not specified",
      arrivalCity: a.from ? CITY_META[a.from as CityId].name : "not specified",
      regions: a.regions.map((r) => REGIONS[r]).join(", ") || "not specified",
      pace: PACES.find((p) => p.id === a.pace)?.label ?? "not specified",
      season: SEASONS.find((s) => s.id === a.season)?.label ?? "not specified",
      party: PARTIES.find((p) => p.id === a.party)?.label ?? "not specified",
      shortlist: matches.slice(0, 5).map((t) => t.title).join(" | ") || "no exact match in catalogue",
    });
    setSending(false);
    if (res.success) setSent(true);
    else setError(res.error ?? "Something went wrong. Please try again.");
  }

  if (sent) {
    return (
      <div className="plane">
        <p className="plane__eyebrow"><i aria-hidden>✦</i> Sent</p>
        <h2 className="plane__title">We have your plan</h2>
        <p className="plane__blurb">
          It arrived with your answers and the {Math.min(matches.length, 5)} closest itineraries
          attached, so the reply will be a real proposal rather than a request for more detail. We
          answer within 24 hours.
        </p>
        <p><Link href="/tours" className="plane__cta">Browse while you wait</Link></p>
      </div>
    );
  }

  return (
    <div className="flow">
      <div className="flow__main">
        <ol className="flow__rail" aria-label="Progress">
          {STEPS.map((s, i) => (
            <li key={s}>
              <button
                type="button"
                className={`flow__step${i === step ? " is-on" : ""}${answered[i] ? " is-done" : ""}`}
                onClick={() => go(i)}
                aria-current={i === step ? "step" : undefined}
              >
                <span>{String(i + 1).padStart(2, "0")}</span> {s}
              </button>
            </li>
          ))}
        </ol>

        <div className={`flow__panel is-${phase}`} key={step}>
          {step === 0 && (
            <Choice q="How long do you have?" help="Including the days you fly. Most people underestimate the driving."
              options={DURATIONS} value={a.duration} onPick={(v) => { set("duration", v); go(1); }} />
          )}
          {step === 1 && (
            <Choice q="Where do you land?" help="We meet you at arrivals, and the route is built outward from there."
              options={CITY_IDS.map((c) => ({
                id: c,
                label: CITY_META[c].name,
                note: `${CITY_META[c].epithet} · ${TOURS.filter((t) => t.city === c).length} routes`,
              }))}
              value={a.from} onPick={(v) => { set("from", v); go(2); }} />
          )}
          {step === 2 && (
            <fieldset className="choice">
              <legend className="choice__q">What do you want to see?</legend>
              <p className="choice__help">Pick any number. Choosing fewer leaves more room to go deep.</p>
              <div className="choice__grid">
                {(Object.keys(REGIONS) as RegionId[]).map((r) => (
                  <button key={r} type="button" aria-pressed={a.regions.includes(r)}
                    className={`choice__opt${a.regions.includes(r) ? " is-on" : ""}`}
                    onClick={() => toggleRegion(r)}>
                    <span className="choice__label">{REGIONS[r]}</span>
                  </button>
                ))}
              </div>
              <button type="button" className="plane__cta" onClick={() => go(3)}>Continue</button>
            </fieldset>
          )}
          {step === 3 && (
            <Choice q="What pace suits you?" help="This decides how many nights you spend in one place."
              options={PACES} value={a.pace} onPick={(v) => { set("pace", v); go(4); }} />
          )}
          {step === 4 && (
            <Choice q="When are you thinking?" help="Season changes what the country looks like more than anything else."
              options={SEASONS} value={a.season} onPick={(v) => { set("season", v); go(5); }} />
          )}
          {step === 5 && (
            <Choice q="How many of you?" help="This decides the vehicle, and it affects the price per person."
              options={PARTIES} value={a.party} onPick={(v) => { set("party", v); go(6); }} />
          )}

          {step < 6 && (
            <p className="flow__skip">
              <button type="button" onClick={() => go(Math.min(6, step + 1))}>Skip this →</button>
            </p>
          )}
        </div>

        {step === 6 && (
          <form className="flow__form" onSubmit={submit}>
            <h3 className="plane__sub">And where do we send it?</h3>
            <input type="text" name="botcheck" tabIndex={-1} autoComplete="off" className="hp" aria-hidden />
            <div className="flow__fields">
              <label>Name *<input name="name" required autoComplete="name" /></label>
              <label>Email *<input name="email" type="email" required autoComplete="email" /></label>
              <label>WhatsApp<input name="whatsapp" autoComplete="tel" /></label>
              <label>Arrival date<input name="arrival" placeholder="e.g. April 2027" /></label>
            </div>
            <label className="flow__msg">
              Anything else we should know
              <textarea name="message" rows={4} placeholder="Mobility, dietary needs, a place you must see, an anniversary…" />
            </label>
            {error && <p className="flow__err">{error}</p>}
            <button type="submit" className="plane__cta" disabled={sending}>
              {sending ? "Sending…" : "Send my plan →"}
            </button>
            <p className="flow__note">No payment now. We reply within 24 hours with a written itinerary and a price.</p>
          </form>
        )}
      </div>

      <aside className="flow__side" aria-live="polite">
        <p className="foot-h">Matching now</p>
        <p className="flow__count">
          {matches.length}
          <span> of {TOURS.length} itineraries</span>
        </p>
        <ul className="flow__matches">
          {matches.slice(0, 5).map((t) => (
            <li key={t.id}>
              <Link href={`/tours/${t.city}/${t.id}`}>
                <span className="flow__m-d">{t.days}D</span>
                <span className="flow__m-t">{t.title}</span>
              </Link>
            </li>
          ))}
          {matches.length === 0 && (
            <li className="flow__none">
              Nothing in the catalogue matches yet — which is fine. Every route is private and built
              to order, so this becomes a new one.
            </li>
          )}
        </ul>
        <p className="flow__side-note">
          Narrowed from the real catalogue as you answer. Only the Grand Traverse has a published
          price; everything else is quoted to your group.
        </p>
      </aside>
    </div>
  );
}

function Choice({
  q, help, options, value, onPick,
}: {
  q: string;
  help: string;
  options: { id: string; label: string; note?: string }[];
  value: string;
  onPick: (v: string) => void;
}) {
  return (
    <fieldset className="choice">
      <legend className="choice__q">{q}</legend>
      <p className="choice__help">{help}</p>
      <div className="choice__grid">
        {options.map((o) => (
          <button key={o.id} type="button" aria-pressed={value === o.id}
            className={`choice__opt${value === o.id ? " is-on" : ""}`} onClick={() => onPick(o.id)}>
            <span className="choice__label">{o.label}</span>
            {o.note && <span className="choice__note">{o.note}</span>}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
