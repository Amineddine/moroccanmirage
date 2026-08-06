import type { Metadata } from "next";
import Link from "next/link";
import { Pair, Plane, Eyebrow, PlaneTitle, Blurb, Ledger } from "@/components/plane/Plane";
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

/** Filtering lives here. URL state, so a filtered view is linkable and needs no JavaScript. */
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
    const e = Object.entries(next).filter(([, v]) => v) as [string, string][];
    return e.length ? `/tours?${new URLSearchParams(e)}` : "/tours";
  };
  const active = Boolean(sp.len || sp.from || sp.region);
  const chip = (on: boolean) => `filter-chip${on ? " filter-chip--on" : ""}`;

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
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Plane>
        <Eyebrow>The catalogue</Eyebrow>
        <PlaneTitle as="h1">Every itinerary</PlaneTitle>
        <Blurb>
          {TOURS.length + 1} private routes, chauffeured end to end by the same driver. Filter by
          how long you have, where you land, or what you want to see.
        </Blurb>

        <div className="filters rise">
          {LENGTHS.map((l) => (
            <Link key={l.id} href={qs({ len: sp.len === l.id ? undefined : l.id })} className={chip(sp.len === l.id)}>
              {l.label}
            </Link>
          ))}
          <span aria-hidden className="filters__div" />
          {CITY_IDS.map((c) => (
            <Link key={c} href={qs({ from: sp.from === c ? undefined : c })} className={chip(sp.from === c)}>
              {CITY_META[c].name}
            </Link>
          ))}
          <span aria-hidden className="filters__div" />
          {(Object.keys(REGIONS) as RegionId[]).map((r) => (
            <Link key={r} href={qs({ region: sp.region === r ? undefined : r })} className={chip(sp.region === r)}>
              {REGIONS[r].replace(/^The /, "")}
            </Link>
          ))}
          <span className="filters__n" aria-live="polite">
            {filtered.length + (active ? 0 : 1)} itineraries
            {active && (
              <>
                {" · "}
                <Link href="/tours" style={{ color: "var(--color-gold)" }}>
                  clear
                </Link>
              </>
            )}
          </span>
        </div>
      </Plane>

      {!active && (
        <Pair
          alt
          priority
          eyebrow="Signature · fixed departure"
          title={GRAND_TRAVERSE.name}
          href="/tours/the-grand-traverse"
          blurb={GRAND_TRAVERSE.subtitle}
          ledger={[
            { label: "Departs", value: GRAND_TRAVERSE.dates },
            { label: "Duration", value: `${GRAND_TRAVERSE.days} days / ${GRAND_TRAVERSE.nights} nights` },
            { label: "Price", value: `$${GRAND_TRAVERSE.priceFrom.toLocaleString("en-US")} per person · final` },
          ]}
          image={{ src: GRAND_TRAVERSE.hero, alt: GRAND_TRAVERSE.subtitle }}
          caption="The only itinerary with a published price"
          placeholder
          action="See the twelve days"
        />
      )}

      {filtered.map((t, i) => (
        <Pair
          key={t.id}
          alt={i % 2 === 1}
          priority={i === 0}
          eyebrow={`From ${CITY_META[t.city].name} · ${t.days} days`}
          title={t.title}
          href={`/tours/${t.city}/${t.id}`}
          blurb={t.tagline}
          ledger={[
            { label: "Duration", value: `${t.days} days / ${t.nights} nights` },
            { label: "Route", value: `${t.start} → ${t.end}` },
            {
              label: "Crosses",
              value: [...(byTrip.get(t.id) ?? [])].map((r) => REGIONS[r].replace(/^The /, "")).join(" · ") || "—",
            },
            { label: "Price", value: "Quote on enquiry" },
          ]}
          image={{ src: t.image, alt: t.title }}
          caption={`${CITY_META[t.city].name} — ${t.days} days`}
          action="See the day-by-day"
        />
      ))}

      {filtered.length === 0 && (
        <Plane alt>
          <Eyebrow>Nothing matches</Eyebrow>
          <PlaneTitle as="h2">Not in the catalogue yet</PlaneTitle>
          <Blurb>
            No itinerary matches that combination. Every route is private and built to order, so
            tell us what you want instead and we will price it.
          </Blurb>
          <p className="rise" style={{ display: "flex", gap: "14px", flexWrap: "wrap" }}>
            <Link href="/customize" className="plane__cta">
              Plan your own
            </Link>
            <Link href="/tours" className="plane__cta">
              Clear filters
            </Link>
          </p>
        </Plane>
      )}
    </main>
  );
}
