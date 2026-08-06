import type { Metadata } from "next";
import Link from "next/link";
import Tile from "@/components/wall/Tile";
import { Wall } from "@/components/wall/Wall";
import { TOURS, CITY_META, CITY_IDS } from "@/data/tours";
import { GRAND_TRAVERSE } from "@/data/grand-traverse";
import { regionsByTrip } from "@/lib/catalogue";
import { REGIONS, type RegionId } from "@/data/places";
import { SITE_URL } from "@/data/site";

export const metadata: Metadata = {
  title: "All itineraries",
  description:
    "Twenty-three private itineraries across Morocco — filter by length, departure city or the regions they cross.",
  alternates: { canonical: "/tours" },
};

const LENGTHS = [
  { id: "3-5", label: "3–5 days", min: 3, max: 5 },
  { id: "6-8", label: "6–8 days", min: 6, max: 8 },
  { id: "9-12", label: "9–12 days", min: 9, max: 12 },
  { id: "13-15", label: "13–15 days", min: 13, max: 15 },
];

/**
 * Filtering lives here and nowhere else — filtering twenty places is pointless,
 * filtering twenty-three itineraries is the actual buying decision.
 *
 * Filters are URL state rather than client state, so a filtered view is linkable,
 * indexable and needs no JavaScript. There is no price filter: with one published
 * price there is nothing to filter on, and a disabled control would only advertise
 * the absence.
 */
export default async function ToursPage({
  searchParams,
}: {
  searchParams: Promise<{ len?: string; from?: string; region?: string }>;
}) {
  const sp = await searchParams;
  const byTrip = regionsByTrip();

  const filtered = TOURS.filter((t) => {
    if (sp.from && t.city !== sp.from) return false;
    if (sp.len) {
      const l = LENGTHS.find((x) => x.id === sp.len);
      if (l && (t.days < l.min || t.days > l.max)) return false;
    }
    if (sp.region && !byTrip.get(t.id)?.has(sp.region as RegionId)) return false;
    return true;
  });

  const qs = (patch: Record<string, string | undefined>) => {
    const next = { ...sp, ...patch };
    const entries = Object.entries(next).filter(([, v]) => v) as [string, string][];
    return entries.length ? `/tours?${new URLSearchParams(entries)}` : "/tours";
  };
  const active = Boolean(sp.len || sp.from || sp.region);
  const chip = (on: boolean) =>
    `tile__chip transition-colors hover:!border-gold ${on ? "!border-gold !bg-gold/10 !text-gold" : ""}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Moroccan Mirage itineraries",
    numberOfItems: TOURS.length + 1,
    itemListElement: TOURS.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.title,
      url: `${SITE_URL}/tours/${t.city}/${t.id}`,
    })),
  };

  return (
    <main className="mx-auto max-w-[1220px] px-6 pt-28 pb-24 lg:px-12 md:pt-36 md:pb-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <p className="tile__eyebrow !text-[10.5px] !tracking-[0.30em]">
        <span aria-hidden className="tile__star">
          ✦
        </span>
        The catalogue
      </p>
      <h1 className="font-display mt-5 max-w-[16ch] text-[clamp(2.2rem,5.4vw,3.8rem)] leading-[1.03] font-light text-bone">
        Every itinerary
      </h1>
      <p className="mt-7 max-w-[58ch] text-[16px] leading-[1.8] text-muted">
        {TOURS.length + 1} private routes, chauffeured end to end by the same driver — you are not
        handed between operators. Filter by how long you have, where you land, or what you want to
        see.
      </p>

      <div className="mt-12 flex flex-wrap items-center gap-2 border border-bone/15 p-4">
        {LENGTHS.map((l) => (
          <Link key={l.id} href={qs({ len: sp.len === l.id ? undefined : l.id })} className={chip(sp.len === l.id)}>
            {l.label}
          </Link>
        ))}
        <span aria-hidden className="mx-1 h-4 w-px bg-bone/15" />
        {CITY_IDS.map((c) => (
          <Link key={c} href={qs({ from: sp.from === c ? undefined : c })} className={chip(sp.from === c)}>
            {CITY_META[c].name}
          </Link>
        ))}
        <span aria-hidden className="mx-1 h-4 w-px bg-bone/15" />
        {(Object.keys(REGIONS) as RegionId[]).map((r) => (
          <Link key={r} href={qs({ region: sp.region === r ? undefined : r })} className={chip(sp.region === r)}>
            {REGIONS[r].replace(/^The /, "")}
          </Link>
        ))}
        <span className="mono-note ml-auto" aria-live="polite">
          {filtered.length + (active ? 0 : 1)} itineraries
          {active && (
            <>
              {" · "}
              <Link href="/tours" className="!text-gold underline underline-offset-4">
                clear
              </Link>
            </>
          )}
        </span>
      </div>

      <Wall>
        {!active && (
          <Tile
            wide
            priority
            eyebrow="Signature · fixed departure"
            title={GRAND_TRAVERSE.name}
            href="/tours/the-grand-traverse"
            image={{ src: GRAND_TRAVERSE.hero, alt: GRAND_TRAVERSE.subtitle }}
            placeholder
            lines={[
              { label: "Departs", value: GRAND_TRAVERSE.dates },
              { label: "Route", value: `${GRAND_TRAVERSE.start} → ${GRAND_TRAVERSE.end}` },
            ]}
            footLeft={`${GRAND_TRAVERSE.days} days · ${GRAND_TRAVERSE.nights} nights`}
            price={`$${GRAND_TRAVERSE.priceFrom.toLocaleString("en-US")} per person · final`}
          />
        )}

        {filtered.map((t, i) => (
          <Tile
            key={t.id}
            alt={i % 4 === 1 || i % 4 === 2}
            priority={i < 2}
            eyebrow={`From ${CITY_META[t.city].name}`}
            title={t.title}
            href={`/tours/${t.city}/${t.id}`}
            image={{ src: t.image, alt: t.title }}
            blurb={t.tagline}
            lines={[
              {
                label: `${t.days}D/${t.nights}N`,
                value:
                  [...(byTrip.get(t.id) ?? [])].map((r) => REGIONS[r].replace(/^The /, "")).join(" · ") || "—",
              },
            ]}
            footLeft={`${t.start} → ${t.end}`}
          />
        ))}
      </Wall>

      {filtered.length === 0 && (
        <p className="mt-10 max-w-[52ch] text-[15.5px] leading-[1.8] text-muted">
          No itinerary matches that combination yet. Every route is private and built to order —{" "}
          <Link href="/customize" className="text-gold underline underline-offset-4">
            tell us what you want instead →
          </Link>
        </p>
      )}
    </main>
  );
}
