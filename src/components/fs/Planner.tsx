"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { sendInquiry } from "@/lib/inquiry";
import { whatsapp } from "@/lib/contact";
import { CITY_META, CITY_IDS, TOURS, type CityId } from "@/data/tours";
import { REGIONS, type RegionId } from "@/data/places";
import { TRIP_NAMES } from "@/data/names";

type Answers = { duration: string; from: string; regions: RegionId[]; pace: string; season: string; party: string };
type Opt = { id: string; label: string; note?: string; img?: { src: string; alt: string; w: number; h: number } };

const DURATIONS = [
  { id: "3-5", label: "3–5 days", min: 3, max: 5, note: "A first taste: the desert, or the north" },
  { id: "6-8", label: "6–8 days", min: 6, max: 8, note: "The classic loop, unhurried" },
  { id: "9-12", label: "9–12 days", min: 9, max: 12, note: "Coast, cities, Sahara and Atlas" },
  { id: "13-15", label: "13–15 days", min: 13, max: 15, note: "The whole country, end to end" },
];
const PACES: Opt[] = [
  { id: "slow", label: "Slow", note: "Two nights in most places, short drives" },
  { id: "balanced", label: "Balanced", note: "Moving days and settled ones" },
  { id: "full", label: "See it all", note: "Long, spectacular driving days" },
];
const SEASONS: Opt[] = [
  { id: "spring", label: "Mar – May", note: "The rose valley in bloom; comfortable everywhere" },
  { id: "summer", label: "Jun – Aug", note: "Hot inland; the coast and mountains stay pleasant" },
  { id: "autumn", label: "Sep – Nov", note: "Clear desert skies; the busiest season" },
  { id: "winter", label: "Dec – Feb", note: "Crisp days, possible Atlas snow" },
];
const PARTIES: Opt[] = [
  { id: "2", label: "Two of us", note: "Saloon or 4×4" },
  { id: "3-4", label: "Three or four", note: "4×4" },
  { id: "5-7", label: "Five to seven", note: "Minivan" },
  { id: "8+", label: "Eight or more", note: "More than one vehicle" },
];
const REGION_IMG: Record<RegionId, { src: string; alt: string; w: number; h: number }> = {
  sahara: { src: "/photos/b-31.jpg", alt: "A camel caravan crossing the dunes", w: 2400, h: 1489 },
  atlas: { src: "/IMLIL.jpg", alt: "Imlil village in the High Atlas", w: 1585, h: 792 },
  imperial: { src: "/photos/tannerie.jpg", alt: "The tannery vats of Fes", w: 2400, h: 1601 },
  atlantic: { src: "/photos/essaouira-2.jpg", alt: "Essaouira's sea fort", w: 2400, h: 1614 },
  north: { src: "/photos/chefchaouen-1.jpg", alt: "Chefchaouen below the mountains", w: 2400, h: 1350 },
};
const STEPS = ["How long", "Fly into", "What to see", "Pace", "When", "Who", "Your details"] as const;
const KEY = "mm-plan-v1";
const EMPTY: Answers = { duration: "", from: "", regions: [], pace: "", season: "", party: "" };

const label = (list: Opt[] | typeof DURATIONS, id: string) => list.find((x) => x.id === id)?.label ?? "";

/**
 * The planner. Six choices, each one narrowing the real catalogue live; the
 * person's details come last. Answers survive a refresh (local only), can be
 * shared as a link, and if sending ever fails the same plan goes by WhatsApp
 * in one tap — nothing typed is lost.
 */
export default function Planner({ regionsByTrip }: { regionsByTrip: Record<string, RegionId[]> }) {
  const [a, setA] = useState<Answers>(EMPTY);
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState<"in" | "out">("in");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const ready = useRef(false);

  // Restore: URL first (shared links, ?from= from a city page), then local draft.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    let next = { ...EMPTY };
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (saved && typeof saved === "object") next = { ...next, ...saved };
    } catch {
      /* private mode: start fresh */
    }
    const d = q.get("d"), f = q.get("from"), r = q.get("r"), p = q.get("pace"), s = q.get("season"), w = q.get("who");
    if (d && DURATIONS.some((x) => x.id === d)) next.duration = d;
    if (f && CITY_IDS.includes(f as CityId)) next.from = f;
    if (r) next.regions = r.split(",").filter((x): x is RegionId => x in REGIONS);
    if (p && PACES.some((x) => x.id === p)) next.pace = p;
    if (s && SEASONS.some((x) => x.id === s)) next.season = s;
    if (w && PARTIES.some((x) => x.id === w)) next.party = w;
    setA(next);
    ready.current = true;
  }, []);

  useEffect(() => {
    if (!ready.current) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(a));
    } catch {
      /* ignore */
    }
  }, [a]);

  const matches = useMemo(
    () =>
      TOURS.filter((t) => {
        const d = DURATIONS.find((x) => x.id === a.duration);
        if (d && (t.days < d.min || t.days > d.max)) return false;
        if (a.from && t.city !== a.from) return false;
        if (a.regions.length && !a.regions.every((r) => (regionsByTrip[t.id] ?? []).includes(r))) return false;
        return true;
      }),
    [a, regionsByTrip]
  );

  const go = (n: number) => {
    if (n === step) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const land = () => {
      setStep(n);
      setPhase("in");
      requestAnimationFrame(() => stageRef.current?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true }));
      const top = (stageRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 96;
      if (window.scrollY > top) window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
    };
    if (reduced) return land();
    setPhase("out");
    window.setTimeout(land, 140);
  };
  const set = <K extends keyof Answers>(k: K, v: Answers[K], next: number) => {
    setA((p) => ({ ...p, [k]: v }));
    go(next);
  };
  const toggle = (r: RegionId) => setA((p) => ({ ...p, regions: p.regions.includes(r) ? p.regions.filter((x) => x !== r) : [...p.regions, r] }));

  const summary: [string, string][] = [
    ["How long", label(DURATIONS, a.duration)],
    ["Fly into", a.from ? CITY_META[a.from as CityId].name : ""],
    ["See", a.regions.map((r) => REGIONS[r].replace(/^The /, "")).join(", ")],
    ["Pace", label(PACES, a.pace)],
    ["When", label(SEASONS, a.season)],
    ["Who", label(PARTIES, a.party)],
  ];
  const done = [a.duration, a.from, a.regions.length ? "y" : "", a.pace, a.season, a.party, ""];
  const planText = summary.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("; ");

  const shareUrl = () => {
    const q = new URLSearchParams();
    if (a.duration) q.set("d", a.duration);
    if (a.from) q.set("from", a.from);
    if (a.regions.length) q.set("r", a.regions.join(","));
    if (a.pace) q.set("pace", a.pace);
    if (a.season) q.set("season", a.season);
    if (a.party) q.set("who", a.party);
    return `${window.location.origin}/customize${q.toString() ? `?${q}` : ""}`;
  };
  const share = async () => {
    const url = shareUrl();
    try {
      if (navigator.share) await navigator.share({ title: "Our Morocco trip plan", url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      /* dismissed */
    }
  };

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    setError(null);
    const fd = new FormData(e.currentTarget);
    const res = await sendInquiry({
      subject: `Trip plan — ${label(DURATIONS, a.duration) || "any length"} from ${a.from ? CITY_META[a.from as CityId].name : "anywhere"}`,
      name: String(fd.get("name") ?? ""),
      email: String(fd.get("email") ?? ""),
      whatsapp: String(fd.get("whatsapp") ?? ""),
      arrival: String(fd.get("arrival") ?? ""),
      message: String(fd.get("message") ?? ""),
      botcheck: String(fd.get("botcheck") ?? ""),
      duration: label(DURATIONS, a.duration) || "not specified",
      arrivalCity: a.from ? CITY_META[a.from as CityId].name : "not specified",
      regions: a.regions.map((r) => REGIONS[r]).join(", ") || "not specified",
      pace: label(PACES, a.pace) || "not specified",
      season: label(SEASONS, a.season) || "not specified",
      party: label(PARTIES, a.party) || "not specified",
      shortlist: matches.slice(0, 5).map((t) => t.title).join(" | ") || "no exact match in catalogue",
    });
    if (res.success) {
      setState("sent");
      try {
        localStorage.removeItem(KEY);
      } catch {
        /* ignore */
      }
    } else {
      setState("idle");
      setError(res.error ?? "Something went wrong.");
    }
  }

  const choice = (q: string, help: string, opts: Opt[], value: string, onPick: (v: string) => void) => (
    <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
      <legend className="sr-only">{q}</legend>
      <h2 className="sign plan__q" data-shade={q} tabIndex={-1}>
        {q}
      </h2>
      <p className="plan__help">{help}</p>
      <div className="plan__opts">
        {opts.map((o, i) => (
          <button key={o.id} type="button" className="opt" aria-pressed={value === o.id} onClick={() => onPick(o.id)} style={{ "--i": i } as React.CSSProperties}>
            <span className="opt__l">{o.label}</span>
            {o.note && <span className="opt__n">{o.note}</span>}
          </button>
        ))}
      </div>
    </fieldset>
  );

  if (state === "sent") {
    return (
      <div className="sent" role="status">
        <h2 className="sign sign--l" data-shade="We have your plan." tabIndex={-1}>
          We have your plan.
        </h2>
        <p className="lead">
          It reached us with your answers and the {Math.min(matches.length, 5)} closest trips attached, so what comes back is a real plan, not a request for more detail. We reply within 24 hours. If you use Gmail, check your junk folder.
        </p>
        <div className="row">
          <Link href="/tours" className="btn">
            Look around while you wait
          </Link>
          <a className="btn btn--mint" href={whatsapp(`Hello, I've just sent a trip plan. ${planText}`)} target="_blank" rel="noopener noreferrer">
            WhatsApp us too
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="plan">
      <div>
        <div className="plan__progress" role="list" aria-label="Your answers so far">
          {STEPS.map((s, i) => (
            <button key={s} type="button" role="listitem" className={done[i] ? "is-done" : undefined} aria-current={i === step ? "step" : undefined} aria-label={`Step ${i + 1}: ${s}${summary[i]?.[1] ? `, ${summary[i][1]}` : ""}`} onClick={() => go(i)} />
          ))}
        </div>
        <p className="label" aria-live="polite">
          Question {step + 1} of {STEPS.length} · {STEPS[step]}
        </p>
        <div ref={stageRef} className={`plan__stage is-${phase}`} key={step}>
          {step === 0 && choice("How long do you have?", "Count the days you fly, too. Morocco is bigger than it looks on a map.", DURATIONS, a.duration, (v) => set("duration", v, 1))}
          {step === 1 &&
            choice(
              "Where do you land?",
              "Your driver meets you inside arrivals, and the route runs outward from there.",
              CITY_IDS.map((c) => ({ id: c, label: CITY_META[c].name, note: `${TOURS.filter((t) => t.city === c).length} of our routes start here` })),
              a.from,
              (v) => set("from", v, 2)
            )}
          {step === 2 && (
            <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
              <legend className="sr-only">What do you most want to see?</legend>
              <h2 className="sign plan__q" data-shade="What do you want to see?" tabIndex={-1}>
                What do you want to see?
              </h2>
              <p className="plan__help">Pick as many as you like. Fewer leaves more time in each.</p>
              <div className="plan__opts">
                {(Object.keys(REGIONS) as RegionId[]).map((r, i) => (
                  <button key={r} type="button" className="opt opt--photo" aria-pressed={a.regions.includes(r)} onClick={() => toggle(r)} style={{ "--i": i } as React.CSSProperties}>
                    <span className="opt__media">
                      <Image src={REGION_IMG[r].src} alt="" width={REGION_IMG[r].w} height={REGION_IMG[r].h} sizes="(min-width: 1100px) 20vw, 46vw" />
                    </span>
                    <span className="opt__text">
                      <span className="opt__l">{REGIONS[r].replace(/^The /, "")}</span>
                    </span>
                    {a.regions.includes(r) && (
                      <span className="opt__tick" aria-hidden="true">
                        ✓
                      </span>
                    )}
                  </button>
                ))}
              </div>
              <div className="plan__nav">
                <button type="button" className="btn" onClick={() => go(3)}>
                  Continue
                </button>
              </div>
            </fieldset>
          )}
          {step === 3 && choice("What pace suits you?", "It decides how many nights you stay put and how long the driving days are.", PACES, a.pace, (v) => set("pace", v, 4))}
          {step === 4 && choice("When are you coming?", "The season changes what the country looks like more than anything else.", SEASONS, a.season, (v) => set("season", v, 5))}
          {step === 5 && choice("How many of you?", "It decides the vehicle, and the price per person.", PARTIES, a.party, (v) => set("party", v, 6))}
          {step === 6 && (
            <form className="form" onSubmit={submit} noValidate={false}>
              <h2 className="sign plan__q" data-shade="Where do we send it?" tabIndex={-1}>
                Where do we send it?
              </h2>
              <p className="plan__help">Last step. A written day-by-day plan and a price come back within 24 hours. Nothing is paid here.</p>
              <input type="text" name="botcheck" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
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
                  WhatsApp
                  <input name="whatsapp" type="tel" autoComplete="tel" inputMode="tel" />
                </label>
                <label>
                  Rough dates
                  <input name="arrival" placeholder="e.g. two weeks in April 2027" />
                </label>
              </div>
              <label>
                Anything else we should know
                <textarea name="message" rows={4} placeholder="Mobility, dietary needs, a place you must see, an anniversary…" />
              </label>
              {error && (
                <div className="form__err" role="alert">
                  <span>{error} Nothing is lost: send the same plan on WhatsApp instead.</span>
                  <a href={whatsapp(`Hello, here is my Morocco trip plan. ${planText}`)} target="_blank" rel="noopener noreferrer">
                    Send it on WhatsApp
                  </a>
                </div>
              )}
              <div className="row">
                <button type="submit" className="btn" disabled={state === "sending"}>
                  {state === "sending" ? "Sending…" : "Send my plan"}
                </button>
              </div>
              <p className="form__note">No payment, no sales call, no mailing list. We only reply to what you asked.</p>
            </form>
          )}
          {step < 6 && step !== 2 && (
            <div className="plan__nav">
              <button type="button" className="go" style={{ border: 0, background: "none", cursor: "pointer", padding: 0, font: "inherit" }} onClick={() => go(step + 1)}>
                Not sure yet
              </button>
              {step > 0 && (
                <button type="button" className="go" style={{ border: 0, background: "none", cursor: "pointer", padding: 0, font: "inherit" }} onClick={() => go(step - 1)}>
                  Back
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <aside className="plan__side board on-dark" aria-label="Trips that still fit">
        <p className="label" style={{ color: "var(--saffron)" }}>Trips that still fit</p>
        <p className="plan__count" aria-live="polite">
          <b className="num">{matches.length}</b>
          <span>{matches.length === TOURS.length ? `of our ${TOURS.length} routes. Answer to narrow it.` : `of our ${TOURS.length} routes still fit`}</span>
        </p>
        <ul className="plan__matches">
          {matches.slice(0, 5).map((t) => (
            <li key={t.id}>
              <Link href={`/tours/${t.city}/${t.id}`}>
                <b className="num">{t.days}d</b>
                <span>{TRIP_NAMES[t.id] ?? t.title}, from {CITY_META[t.city].name}</span>
              </Link>
            </li>
          ))}
          {matches.length === 0 && <li style={{ padding: "10px 0" }}>No exact match, which is fine: every route is private, so this one gets drawn for you.</li>}
        </ul>
        <dl className="plan__summary">
          {summary.filter(([, v]) => v).map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <div className="row" style={{ marginTop: 16 }}>
          <button type="button" className="btn btn--white btn--sm" onClick={share}>
            {copied ? "Link copied" : "Share this plan"}
          </button>
        </div>
      </aside>
    </div>
  );
}
