"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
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

const STEPS = ["How long", "Fly into", "What to see", "Pace", "When", "Who", "Where to send it"] as const;

export default function CustomizeClient({
  regionsByTrip,
  map,
}: {
  regionsByTrip: Record<string, RegionId[]>;
  /** The route map, rendered on the server; this lights it to match the answers. */
  map?: ReactNode;
}) {
  const mapRef = useRef<HTMLDivElement>(null);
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

  /**
   * The map answers too: the regions you pick light up, the arrival city is
   * marked, and only the itineraries still in the running stay inked.
   */
  useEffect(() => {
    const fig = mapRef.current;
    if (!fig) return;
    const keep = new Set(matches.map((t) => t.id));
    const narrowed = matches.length < TOURS.length;
    fig.querySelectorAll<SVGElement>("[data-line]").forEach((el) => {
      const on = keep.has(el.dataset.line!);
      el.classList.toggle("is-hot", narrowed && on);
      el.classList.toggle("is-out", !on);
    });
    fig.querySelectorAll<HTMLElement | SVGElement>("[data-region]").forEach((el) => {
      el.classList.toggle("is-lit", a.regions.includes(el.dataset.region as RegionId));
    });
    fig.querySelectorAll<HTMLElement | SVGElement>("[data-stop]").forEach((el) => {
      el.classList.toggle("is-current", !!a.from && el.dataset.stop === a.from);
    });
  }, [matches, a.regions, a.from]);

  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => setA((p) => ({ ...p, [k]: v }));
  const toggleRegion = (r: RegionId) =>
    setA((p) => ({
      ...p,
      regions: p.regions.includes(r) ? p.regions.filter((x) => x !== r) : [...p.regions, r],
    }));

  const answered = [a.duration, a.from, a.regions.length ? "y" : "", a.pace, a.season, a.party, ""];

  /**
   * What each stop on the survey says once it has been answered.
   *
   * The old rail showed only which steps were done, which meant the choices
   * themselves were invisible the moment you moved on — to re-read your own
   * answer you had to click back to the step. Writing the value under the
   * marker turns the progress indicator into a summary of the route so far,
   * which is the thing you actually want to see while deciding the next one.
   */
  const summary: string[] = [
    DURATIONS.find((d) => d.id === a.duration)?.label ?? "",
    a.from ? CITY_META[a.from as CityId].name : "",
    a.regions.length
      ? a.regions.length === 1
        ? REGIONS[a.regions[0]]
        : `${a.regions.length} regions`
      : "",
    PACES.find((x) => x.id === a.pace)?.label ?? "",
    SEASONS.find((x) => x.id === a.season)?.label ?? "",
    PARTIES.find((x) => x.id === a.party)?.label ?? "",
    "",
  ];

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
        <p className="plane__eyebrow"><i aria-hidden /> Sent</p>
        <h2 className="plane__title mirage">We have your plan</h2>
        <p className="plane__blurb">
          It reached us with your answers and the {Math.min(matches.length, 5)} closest trips
          attached, so what comes back is a real plan rather than a request for more detail. We
          reply within 24 hours — check your junk folder if you use Gmail.
        </p>
        <p><Link href="/tours" className="plane__cta">Look around while you wait</Link></p>
      </div>
    );
  }

  return (
    <div className="flow">
      <div className="flow__main">
        {/* The survey. Seven stops on one line — the shape of the thing being
            planned, drawn as the control that plans it. */}
        <ol className="survey" aria-label="Your route so far">
          {STEPS.map((s, i) => (
            <li key={s}>
              <button
                type="button"
                className={`survey__stop${i === step ? " is-on" : ""}${answered[i] ? " is-done" : ""}`}
                onClick={() => go(i)}
                aria-current={i === step ? "step" : undefined}
              >
                <span className="survey__n">{String(i + 1).padStart(2, "0")}</span>
                <span className="survey__node" aria-hidden />
                <span className="survey__k">{s}</span>
                <span className="survey__v" data-empty={summary[i] ? undefined : "true"}>
                  {summary[i] || (i === 6 ? "" : "—")}
                </span>
              </button>
            </li>
          ))}
        </ol>

        <div className={`flow__panel is-${phase}`} key={step}>
          {step === 0 && (
            <Choice q="How long do you have?" help="Count the days you fly, too. Morocco is bigger than it looks on a map."
              options={DURATIONS} value={a.duration} onPick={(v) => { set("duration", v); go(1); }} />
          )}
          {step === 1 && (
            <Choice q="Which airport do you fly into?" help="We meet you inside the terminal, and the route is built outward from there."
              options={CITY_IDS.map((c) => ({
                id: c,
                label: CITY_META[c].name,
                note: `${CITY_META[c].epithet} · ${TOURS.filter((t) => t.city === c).length} routes`,
              }))}
              value={a.from} onPick={(v) => { set("from", v); go(2); }} />
          )}
          {step === 2 && (
            <fieldset className="choice">
              <legend className="choice__q">What do you most want to see?</legend>
              <p className="choice__help">Pick as many as you like. Choosing fewer leaves more time in each one.</p>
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
            <Choice q="What pace suits you?" help="This decides how many nights you stay put, and how long the driving days are."
              options={PACES} value={a.pace} onPick={(v) => { set("pace", v); go(4); }} />
          )}
          {step === 4 && (
            <Choice q="When are you thinking of coming?" help="The season changes what the country looks like more than anything else."
              options={SEASONS} value={a.season} onPick={(v) => { set("season", v); go(5); }} />
          )}
          {step === 5 && (
            <Choice q="How many of you are travelling?" help="This decides the vehicle, and it changes the price per person."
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
            <h3 className="plane__sub">Where do we send the plan?</h3>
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
            <p className="flow__note">
              No payment, now or on this website. You get a written day-by-day plan and a price
              within 24 hours.
            </p>
          </form>
        )}
      </div>

      <aside className="flow__side">
        {map && (
          <div className="flow__map" ref={mapRef}>
            {map}
          </div>
        )}
        <p className="foot-h">Trips that still fit</p>
        <p className="flow__count" aria-live="polite">
          <b key={matches.length}>{matches.length}</b>
          <span>
            {matches.length === TOURS.length
              ? `of our ${TOURS.length} trips — answer a question to narrow it`
              : `of our ${TOURS.length} trips still fit`}
          </span>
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
          These are real trips, narrowing as you answer. Only The Grand Traverse has a set price;
          everything else is priced for your group.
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
