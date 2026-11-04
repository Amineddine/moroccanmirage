import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { SITE_URL } from "@/data/site";
import { PLACES_BY_ID } from "@/data/places";
import { glossaryFor, STEPS } from "@/data/plain";
import type { Photo } from "@/lib/photos";
import { Plate } from "./Media";
import { Arrow } from "./Btn";

/* ── structured data ───────────────────────────────────────────────────── */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

/* ── breadcrumbs, visible and in schema ───────────────────────────────── */
export type Crumb = { name: string; href: string };

export function Crumbs({ items, className = "" }: { items: Crumb[]; className?: string }) {
  const all = [{ name: "Home", href: "/" }, ...items];
  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: `${SITE_URL}${c.href === "/" ? "" : c.href}`,
    })),
  };
  return (
    <nav aria-label="Breadcrumb" className={`crumbs ${className}`}>
      <JsonLd data={ld} />
      <ol>
        {all.map((c, i) => (
          <li key={c.href}>
            {i === all.length - 1 ? <span aria-current="page">{c.name}</span> : <Link href={c.href}>{c.name}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* ── facts on a board ─────────────────────────────────────────────────── */
export type Fact = { k: string; v: ReactNode };

export function Board({
  items,
  tone = "carbon",
  cols,
  className = "",
}: {
  items: Fact[];
  tone?: "carbon" | "saffron" | "white";
  cols?: boolean;
  className?: string;
}) {
  return (
    <dl className={`board${tone === "carbon" ? "" : ` board--${tone}`}${cols ? " board--cols" : ""}${className ? ` ${className}` : ""}`}>
      {items.map((f) => (
        <div key={f.k}>
          <dt>{f.k}</dt>
          <dd>{f.v}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ── the route, as a bus-line sign ────────────────────────────────────── */
export function RouteLine({
  stops,
  dayEnds,
  label,
}: {
  stops: string[];
  /** index into `stops` where each day ends */
  dayEnds?: number[];
  label: string;
}) {
  // Collapse repeats ("Fes, Fes") and note which days end at each stop.
  const rows: { id: string; days: number[] }[] = [];
  stops.forEach((id, i) => {
    const days = (dayEnds ?? []).map((e, d) => (e === i ? d + 1 : 0)).filter(Boolean);
    const last = rows[rows.length - 1];
    if (last && last.id === id) last.days.push(...days);
    else rows.push({ id, days });
  });
  return (
    <div className="routeline" role="region" aria-label={label} tabIndex={0}>
      <ol>
        {rows.map((r, i) => (
          <li key={`${r.id}-${i}`} className={i === 0 || i === rows.length - 1 ? "is-end" : undefined}>
            <b>{PLACES_BY_ID[r.id] ? <Link href={`/places/${r.id}`}>{PLACES_BY_ID[r.id].name}</Link> : r.id}</b>
            {r.days.length > 0 && (
              <span>
                {r.days.length === 1 ? `Night ${r.days[0]}` : `Nights ${r.days[0]}–${r.days[r.days.length - 1]}`}
              </span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ── questions ────────────────────────────────────────────────────────── */
export type Qa = { q: string; a: string };

export const faqLd = (items: readonly Qa[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

export function Faq({ items, withLd = true }: { items: readonly Qa[]; withLd?: boolean }) {
  return (
    <div className="faq">
      {withLd && <JsonLd data={faqLd(items)} />}
      {items.map((f) => (
        <details key={f.q}>
          <summary>{f.q}</summary>
          <p className="faq__a">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

/* ── trips, as a departures board ─────────────────────────────────────── */
export type TripRowData = {
  id: string;
  href: string;
  days: number;
  nights: number;
  name: string;
  route: string;
  meta: string;
  price: string;
  sig?: boolean;
};

export function TripRow({ r }: { r: TripRowData }) {
  return (
    <Link href={r.href} className={`trip${r.sig ? " trip--sig" : ""}`}>
      <span className="trip__d num" aria-hidden="true">
        {String(r.days).padStart(2, "0")}
        <small>days</small>
      </span>
      <span className="trip__t">
        <span className="sr-only">{r.days} days: </span>
        {r.name}
      </span>
      <span className="trip__r">{r.route}</span>
      <span className="trip__m">{r.meta}</span>
      <span className="trip__p">{r.price}</span>
    </Link>
  );
}

/** `compact` keeps the two-column phone layout at every width, for narrow columns. */
export function TripList({ rows, pad, compact }: { rows: TripRowData[]; pad?: boolean; compact?: boolean }) {
  return (
    <ul className={`trips${pad ? " trips--pad" : ""}${compact ? " trips--compact" : ""}`}>
      {rows.map((r) => (
        <li key={r.id}>
          <TripRow r={r} />
        </li>
      ))}
    </ul>
  );
}

/* ── cards ────────────────────────────────────────────────────────────── */
export function Card({
  href,
  photo,
  plate,
  kicker,
  title,
  note,
  meta,
  sizes = "(min-width: 1100px) 30vw, (min-width: 700px) 46vw, 92vw",
  as: H = "h3",
}: {
  href: string;
  photo?: Photo | null;
  plate?: { id: string; name: string; kicker?: string; fact?: string; tone?: "saffron" | "cobalt" | "carbon" };
  kicker?: string;
  title: string;
  note?: string;
  meta?: string;
  sizes?: string;
  as?: "h2" | "h3";
}) {
  return (
    <Link href={href} className="card">
      <div className="card__media">
        {photo ? (
          <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes={sizes} />
        ) : plate ? (
          <Plate {...plate} />
        ) : null}
      </div>
      {kicker && <p className="card__kicker">{kicker}</p>}
      <H className="card__t">{title}</H>
      {note && <p className="card__note">{note}</p>}
      {meta && (
        <p className="card__meta">
          {meta}
          <Arrow />
        </p>
      )}
    </Link>
  );
}

/* ── the local words used on a page, explained once at the foot ───────── */
export function Words({ from }: { from: (string | undefined | readonly string[])[] }) {
  const words = glossaryFor(...from);
  if (!words.length) return null;
  return (
    <section className="words" aria-labelledby="words-h">
      <h2 id="words-h" className="label">
        Words on this page
      </h2>
      <dl>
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

/* ── how booking works ────────────────────────────────────────────────── */
export function Steps() {
  return (
    <ol className="steps">
      {STEPS.map((s) => (
        <li key={s.n} className="step">
          <span className="step__n num" aria-hidden="true" data-shade={s.n}>
            {s.n}
          </span>
          <h3 className="h3">
            <span className="sr-only">Step {Number(s.n)}: </span>
            {s.h}
          </h3>
          <p>{s.p}</p>
        </li>
      ))}
    </ol>
  );
}

/** Four things true of every trip. */
export const PROMISES: { b: string; s: string }[] = [
  { b: "Private. Never a group.", s: "Your party only, in your own vehicle, on your own schedule." },
  { b: "One driver, start to finish.", s: "The same person from the airport to your last day — never handed between city agents." },
  { b: "Nothing to pay here.", s: "A written day-by-day plan and a price come first. A deposit only once you have both." },
  { b: "Since 2018.", s: "Based in Marrakech, on these roads all year." },
];

export function Promises() {
  return (
    <ul className="promises">
      {PROMISES.map((p) => (
        <li key={p.b}>
          <b>{p.b}</b>
          <span>{p.s}</span>
        </li>
      ))}
    </ul>
  );
}
