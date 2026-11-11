"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import OverviewMap from "@/components/lime/OverviewMap";
import { sendInquiry } from "@/lib/inquiry";
import { whatsapp } from "@/lib/contact";
import outline from "@/generated/outline.json";

export type Pic = { src: string; alt: string; w: number; h: number };
export type PlanEntry = { id: string; name: string; href: string; days: number; city: string; cityName: string; regions: string[]; pic: Pic | null; price: string | null; kind: string };
type Opt = { id: string; label: string; note?: string; pic?: Pic | null; at?: string; min?: number; max?: number };
type Answers = { duration: string; from: string; regions: string[]; pace: string; season: string; party: string };

const STEPS = ["How long", "Where you land", "What to see", "Pace", "When", "Who", "Your details"] as const;
const KEY = "mm-plan-v2";
const EMPTY: Answers = { duration: "", from: "", regions: [], pace: "", season: "", party: "" };
const AIRPORTS = outline.airports as unknown as Record<string, [number, number]>;

/**
 * The planner, as a journey of its own. Each question is answered with a
 * photograph, and the engraved map beside it follows every answer: the
 * journeys that still fit stay drawn, the others fall back, and the airport
 * you choose is marked in gold. The progress is a route with a station per
 * question. Answers survive a refresh (this browser only), can be shared as a
 * link, and if sending fails the same plan goes by WhatsApp in one tap.
 */
export default function Planner({
  entries,
  durations,
  cities,
  regions,
  paces,
  seasons,
  parties,
}: {
  entries: PlanEntry[];
  durations: Opt[];
  cities: Opt[];
  regions: Opt[];
  paces: Opt[];
  seasons: Opt[];
  parties: Opt[];
}) {
  const [a, setA] = useState<Answers>(EMPTY);
  const [step, setStep] = useState(0);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const ready = useRef(false);

  // Restore: a shared link first (and ?from= from a city page), then this browser's draft.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    let next = { ...EMPTY };
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (saved && typeof saved === "object") next = { ...next, ...saved };
    } catch {
      /* private mode: start fresh */
    }
    const pick = (k: string, list: Opt[]) => (q.get(k) && list.some((o) => o.id === q.get(k)) ? q.get(k)! : "");
    next.duration = pick("d", durations) || next.duration;
    next.from = pick("from", cities) || next.from;
    next.pace = pick("pace", paces) || next.pace;
    next.season = pick("season", seasons) || next.season;
    next.party = pick("who", parties) || next.party;
    const r = q.get("r");
    if (r) next.regions = r.split(",").filter((x) => regions.some((o) => o.id === x));
    setA(next);
    ready.current = true;
  }, [durations, cities, regions, paces, seasons, parties]);

  useEffect(() => {
    if (!ready.current) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(a));
    } catch {
      /* ignore */
    }
  }, [a]);

  const matches = useMemo(() => {
    const d = durations.find((x) => x.id === a.duration);
    return entries.filter(
      (e) => (!d || (e.days >= d.min! && e.days <= d.max!)) && (!a.from || e.city === a.from) && (!a.regions.length || a.regions.every((r) => e.regions.includes(r)))
    );
  }, [a, entries, durations]);
  const answered = !!(a.duration || a.from || a.regions.length);

  const go = (n: number) => {
    if (n === step) return;
    setStep(n);
    requestAnimationFrame(() => {
      stage.current?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
      const top = (stage.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 140;
      if (window.scrollY > top) window.scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  };
  const set = (k: Exclude<keyof Answers, "regions">, v: string, next: number) => {
    setA((p) => ({ ...p, [k]: p[k] === v ? "" : v }));
    window.setTimeout(() => go(next), 420);
  };
  const toggle = (r: string) => setA((p) => ({ ...p, regions: p.regions.includes(r) ? p.regions.filter((x) => x !== r) : [...p.regions, r] }));

  const name = (list: Opt[], id: string) => list.find((x) => x.id === id)?.label ?? "";
  const summary: [string, string][] = [
    ["How long", name(durations, a.duration)],
    ["Landing in", name(cities, a.from)],
    ["To see", a.regions.map((r) => name(regions, r)).join(", ")],
    ["Pace", name(paces, a.pace)],
    ["When", name(seasons, a.season)],
    ["Who", name(parties, a.party)],
  ];
  const done = [a.duration, a.from, a.regions.length ? "y" : "", a.pace, a.season, a.party, ""];
  const planText = summary.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("; ");

  const share = async () => {
    const q = new URLSearchParams();
    if (a.duration) q.set("d", a.duration);
    if (a.from) q.set("from", a.from);
    if (a.regions.length) q.set("r", a.regions.join(","));
    if (a.pace) q.set("pace", a.pace);
    if (a.season) q.set("season", a.season);
    if (a.party) q.set("who", a.party);
    const url = `${window.location.origin}/customize${q.toString() ? `?${q}` : ""}`;
    try {
      if (navigator.share) await navigator.share({ title: "Our Morocco journey plan", url });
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
      subject: `Journey plan: ${name(durations, a.duration) || "any length"} from ${name(cities, a.from) || "anywhere"}`,
      name: String(fd.get("name") ?? ""),
      email: String(fd.get("email") ?? ""),
      whatsapp: String(fd.get("whatsapp") ?? ""),
      arrival: String(fd.get("arrival") ?? ""),
      message: String(fd.get("message") ?? ""),
      botcheck: String(fd.get("botcheck") ?? ""),
      duration: name(durations, a.duration) || "not specified",
      arrivalCity: name(cities, a.from) || "not specified",
      regions: a.regions.map((r) => name(regions, r)).join(", ") || "not specified",
      pace: name(paces, a.pace) || "not specified",
      season: name(seasons, a.season) || "not specified",
      party: name(parties, a.party) || "not specified",
      shortlist: matches.slice(0, 5).map((t) => t.name).join(" | ") || "no exact match in the catalogue",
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

  const tick = (
    <svg className="pl-opt__tick" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" />
      <path d="M6.5 12.5l3.6 3.4 7.4-8" pathLength={1} />
    </svg>
  );

  const choice = (q: string, help: string, opts: Opt[], picked: (id: string) => boolean, onPick: (id: string) => void, multi = false) => (
    <fieldset className="pl-q">
      <legend className="sr-only">{q}</legend>
      <h2 className="pl-q__t" tabIndex={-1}>
        <span>{q}</span>
      </h2>
      <p className="pl-q__help">{help}</p>
      <div className="pl-opts" style={{ "--cols": opts.length === 4 ? 2 : opts.length > 6 ? 4 : 3 } as CSSProperties}>
        {opts.map((o, i) => {
          const on = picked(o.id);
          const at = o.at ? AIRPORTS[o.at] : null;
          return (
            <button key={o.id} type="button" className={`pl-opt${o.pic ? "" : " pl-opt--plain"}`} aria-pressed={on} onClick={() => onPick(o.id)} style={{ "--i": i } as CSSProperties}>
              <span className="pl-opt__media">
                {o.pic ? (
                  <Image src={o.pic.src} alt="" width={o.pic.w} height={o.pic.h} sizes="(min-width: 1200px) 22vw, (min-width: 700px) 40vw, 90vw" />
                ) : (
                  <span className="pl-opt__nopic" />
                )}
                {at && (
                  // Where this airport is: the country's outline, engraved, with the point drawn in gold.
                  <svg className="pl-loc" viewBox={outline.viewBox.join(" ")} aria-hidden="true">
                    <path d={outline.d} />
                    <circle cx={at[0]} cy={at[1]} r={40} className="pl-loc__ring" />
                    <circle cx={at[0]} cy={at[1]} r={19} className="pl-loc__dot" />
                  </svg>
                )}
              </span>
              <span className="pl-opt__text">
                <span className="pl-opt__l">{o.label}</span>
                {o.note && <span className="pl-opt__n">{o.note}</span>}
              </span>
              {on && tick}
            </button>
          );
        })}
      </div>
      {multi && (
        <div className="pl-nav">
          <button type="button" className="btn" onClick={() => go(step + 1)}>
            {a.regions.length ? "Continue" : "Skip: anything goes"}
          </button>
        </div>
      )}
    </fieldset>
  );

  if (state === "sent") {
    return (
      <div className="sent" role="status">
        <h2 tabIndex={-1}>We have your plan.</h2>
        <p className="t-lead">
          It reached us with your answers and the {Math.min(matches.length, 5)} closest journeys attached, so what comes back is a real plan, not a request for more detail. We reply within 24 hours; if you use Gmail, check the junk folder.
        </p>
        <div className="row">
          <Link href="/tours" className="btn">
            Look around while you wait
          </Link>
          <a className="btn btn--quiet" href={whatsapp(`Hello, I've just sent a journey plan. ${planText}`)} target="_blank" rel="noopener noreferrer">
            WhatsApp us too
          </a>
        </div>
      </div>
    );
  }

  const progress = done.filter(Boolean).length;
  return (
    <div className="pl">
      <nav className="pl-route" aria-label="Your answers so far">
        <span className="pl-route__line" aria-hidden="true">
          <span style={{ transform: `scaleX(${step / (STEPS.length - 1)})` }} />
        </span>
        <ol>
          {STEPS.map((s, i) => (
            <li key={s} className={`${done[i] ? "is-done" : ""}${i === step ? " is-here" : ""}`}>
              <button type="button" onClick={() => go(i)} aria-current={i === step ? "step" : undefined} aria-label={`Question ${i + 1}: ${s}${summary[i]?.[1] ? `, ${summary[i][1]}` : ""}`}>
                <span className="pl-route__dot" aria-hidden="true" />
                <span className="pl-route__l">{s}</span>
                <span className="pl-route__v">{summary[i]?.[1] || " "}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div className="pl-body">
        <div ref={stage} className="pl-stage" key={step} aria-live="polite">
          <p className="t-label">
            Question {step + 1} of {STEPS.length}
          </p>
          {step === 0 && choice("How long do you have?", "Count the days you fly, too. Morocco is bigger than it looks on a map.", durations, (id) => a.duration === id, (id) => set("duration", id, 1))}
          {step === 1 && choice("Where do you land?", "Your driver-guide meets you inside arrivals, and the journey runs outward from there.", cities, (id) => a.from === id, (id) => set("from", id, 2))}
          {step === 2 && choice("What do you want to see?", "Pick as many as you like. Fewer leaves more time in each.", regions, (id) => a.regions.includes(id), toggle, true)}
          {step === 3 && choice("What pace suits you?", "It decides how many nights you stay put and how long the driving days are.", paces, (id) => a.pace === id, (id) => set("pace", id, 4))}
          {step === 4 && choice("When are you coming?", "The season changes what the country looks like more than anything else.", seasons, (id) => a.season === id, (id) => set("season", id, 5))}
          {step === 5 && choice("How many of you?", "It decides the vehicle, and the price per person.", parties, (id) => a.party === id, (id) => set("party", id, 6))}
          {step === 6 && (
            <form className="form pl-form" onSubmit={submit}>
              <h2 className="pl-q__t" tabIndex={-1}>
                <span>Where do we send it?</span>
              </h2>
              <p className="pl-q__help">Last step. A written day-by-day plan and a price come back within 24 hours. Nothing is paid here.</p>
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
                  <a href={whatsapp(`Hello, here is my Morocco journey plan. ${planText}`)} target="_blank" rel="noopener noreferrer">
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
          {step !== 2 && (
            <div className="pl-nav">
              {step < 6 && (
                <button type="button" className="more" onClick={() => go(step + 1)}>
                  Not sure yet
                </button>
              )}
              {step > 0 && (
                <button type="button" className="more" onClick={() => go(step - 1)}>
                  Back
                </button>
              )}
            </div>
          )}
        </div>

        <aside className="pl-side" aria-label="Journeys that still fit">
          <div className="pl-side__head">
            <p className="t-label">Your journey so far</p>
            <p className="pl-count" aria-live="polite">
              <b>{matches.length}</b>
              <span>{answered ? `of our ${entries.length} journeys still fit` : `journeys on the map. Each answer redraws it.`}</span>
            </p>
          </div>
          <OverviewMap visible={answered ? matches.map((m) => m.id) : undefined} pin={a.from ? AIRPORTS[a.from] : undefined} />
          <ul className="pl-matches">
            {matches.slice(0, 4).map((m) => (
              <li key={m.id}>
                <Link href={m.href}>
                  <span className="pl-matches__ph">{m.pic && <Image src={m.pic.src} alt="" width={m.pic.w} height={m.pic.h} sizes="88px" />}</span>
                  <span>
                    <b>{m.name}</b>
                    <span>
                      {m.days} days from {m.cityName}
                      {m.price ? ` · ${m.price}` : ""}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
            {matches.length === 0 && <li className="pl-matches__none">No journey fits exactly, which is fine: every journey is private, so this one is drawn for you.</li>}
          </ul>
          {progress > 0 && (
            <div className="row" style={{ marginTop: 6 }}>
              <button type="button" className="btn btn--quiet" onClick={share}>
                {copied ? "Link copied" : "Share this plan"}
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
