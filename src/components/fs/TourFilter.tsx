"use client";

import { useEffect, useMemo, useState } from "react";
import { TripList, type TripRowData } from "./Blocks";
import { Btn } from "./Btn";

export type FilterRow = TripRowData & { city: string; regions: string[] };
type Opt = { id: string; label: string };

const LENGTHS = [
  { id: "3-5", label: "3–5 days", min: 3, max: 5 },
  { id: "6-8", label: "6–8 days", min: 6, max: 8 },
  { id: "9-12", label: "9–12 days", min: 9, max: 12 },
  { id: "13-15", label: "13–15 days", min: 13, max: 15 },
];

/**
 * The departures board with its filters. The page is static (fast, and its
 * metadata is in the head for every visitor); filters live in the URL —
 * ?len=6-8&from=fes&region=sahara — so a filtered view can be shared, and the
 * links that pointed at these URLs before still work.
 */
export default function TourFilter({ rows, cities, regions }: { rows: FilterRow[]; cities: Opt[]; regions: Opt[] }) {
  const [len, setLen] = useState<string>();
  const [from, setFrom] = useState<string>();
  const [region, setRegion] = useState<string>();

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setLen(LENGTHS.find((l) => l.id === q.get("len"))?.id);
    setFrom(cities.find((c) => c.id === q.get("from"))?.id);
    setRegion(regions.find((r) => r.id === q.get("region"))?.id);
  }, [cities, regions]);

  useEffect(() => {
    const q = new URLSearchParams();
    if (len) q.set("len", len);
    if (from) q.set("from", from);
    if (region) q.set("region", region);
    const s = q.toString();
    window.history.replaceState(window.history.state, "", s ? `?${s}` : window.location.pathname);
  }, [len, from, region]);

  const visible = useMemo(() => {
    const l = LENGTHS.find((x) => x.id === len);
    return rows.filter(
      (r) => (!l || (r.days >= l.min && r.days <= l.max)) && (!from || r.city === from) && (!region || r.regions.includes(region))
    );
  }, [rows, len, from, region]);

  const active = Boolean(len || from || region);
  const group = (k: string, opts: Opt[], v: string | undefined, set: (x?: string) => void) => (
    <div className="filters__g" role="group" aria-label={k}>
      <span className="filters__k">{k}</span>
      <div>
        {opts.map((o) => (
          <button key={o.id} type="button" className="chip" aria-pressed={v === o.id} onClick={() => set(v === o.id ? undefined : o.id)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <div className="filters">
        {group("How long", LENGTHS, len, setLen)}
        {group("Fly into", cities, from, setFrom)}
        {group("You want to see", regions, region, setRegion)}
        {active && (
          <p>
            <button type="button" className="go" style={{ border: 0, background: "none", cursor: "pointer", padding: 0 }} onClick={() => { setLen(undefined); setFrom(undefined); setRegion(undefined); }}>
              Clear filters
            </button>
          </p>
        )}
      </div>
      <p className="count" aria-live="polite">
        {visible.length === 0 ? "No trip matches those filters" : `${visible.length} ${visible.length === 1 ? "trip" : "trips"}${active ? ` of ${rows.length}` : ""}`}
      </p>
      {visible.length > 0 ? (
        <div className="boards">
          {[{ id: "grand", label: "Our flagship · set dates" }, ...cities.map((c) => ({ id: c.id, label: `Fly into ${c.label}` }))].map((g) => {
            const rs = visible.filter((r) => r.city === g.id);
            if (!rs.length) return null;
            return (
              <section key={g.id} className="boards__g" aria-labelledby={`b-${g.id}`}>
                <h2 id={`b-${g.id}`} className="boards__h">
                  <span className="sign sign--s" data-shade={g.label}>
                    {g.label}
                  </span>
                  <span className="label">
                    {rs.length} {rs.length === 1 ? "trip" : "trips"}
                  </span>
                </h2>
                <TripList rows={rs} />
              </section>
            );
          })}
        </div>
      ) : (
        <div className="board board--saffron" style={{ gap: 14 }}>
          <p className="h3">We have not built that one yet.</p>
          <p>Every route is private and built to order, so this is easily fixed: tell us what you want and we will price it.</p>
          <div className="row">
            <Btn href="/customize" arrow>
              Draw my route
            </Btn>
          </div>
        </div>
      )}
    </>
  );
}
