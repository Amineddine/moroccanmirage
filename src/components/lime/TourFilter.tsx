"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import JourneyCard from "@/components/lime/JourneyCard";
import OverviewMap from "@/components/lime/OverviewMap";
import type { Entry } from "@/lib/catalog";

type Opt = { id: string; label: string };
type Len = Opt & { min: number; max: number };

/**
 * The journeys with their filters. The page is static; filters live in the
 * URL (?len=6-8&from=fes&region=sahara&kind=rail) so a filtered view can be
 * shared and the links that pointed here before still work. The map above
 * the list redraws only the journeys that still match.
 */
export default function TourFilter({ entries, lengths, cities, regions, kinds }: { entries: Entry[]; lengths: Len[]; cities: Opt[]; regions: Opt[]; kinds: Opt[] }) {
  const [len, setLen] = useState<string>();
  const [from, setFrom] = useState<string>();
  const [region, setRegion] = useState<string>();
  const [kind, setKind] = useState<string>();

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setLen(lengths.find((l) => l.id === q.get("len"))?.id);
    setFrom(cities.find((c) => c.id === q.get("from"))?.id);
    setRegion(regions.find((r) => r.id === q.get("region"))?.id);
    setKind(kinds.find((k) => k.id === q.get("kind"))?.id);
  }, [lengths, cities, regions, kinds]);

  useEffect(() => {
    const q = new URLSearchParams();
    if (len) q.set("len", len);
    if (from) q.set("from", from);
    if (region) q.set("region", region);
    if (kind) q.set("kind", kind);
    const s = q.toString();
    window.history.replaceState(window.history.state, "", s ? `?${s}` : window.location.pathname);
  }, [len, from, region, kind]);

  const visible = useMemo(() => {
    const l = lengths.find((x) => x.id === len);
    return entries.filter(
      (e) =>
        (!l || (e.days >= l.min && e.days <= l.max)) &&
        (!from || e.city === from || (from === "casablanca" && e.city === "grand")) &&
        (!region || e.regions.includes(region as Entry["regions"][number])) &&
        (!kind || e.kind === kind)
    );
  }, [entries, lengths, len, from, region, kind]);
  const active = Boolean(len || from || region || kind);
  const ids = useMemo(() => (active ? visible.map((e) => e.id) : undefined), [active, visible]);

  const group = (k: string, opts: Opt[], v: string | undefined, set: (x?: string) => void) => (
    <div className="filters__g" role="group" aria-label={k}>
      <span className="filters__k">{k}</span>
      {opts.map((o) => (
        <button key={o.id} type="button" className="chip" aria-pressed={v === o.id} onClick={() => set(v === o.id ? undefined : o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );

  return (
    <>
      <div className="filters">
        {group("How long", lengths, len, setLen)}
        {group("Starting from", cities, from, setFrom)}
        {group("Travelling", kinds, kind, setKind)}
        {group("To see", regions, region, setRegion)}
      </div>
      <div style={{ marginTop: "var(--s5)" }}>
        <OverviewMap visible={ids} height="78svh" />
      </div>
      <p className="count" aria-live="polite" style={{ marginTop: "var(--s4)" }}>
        {visible.length === 0 ? "No journey matches those choices" : `${visible.length} ${visible.length === 1 ? "journey" : "journeys"}${active ? ` of ${entries.length}` : ""}`}
        {active && (
          <>
            {"  "}
            <button type="button" className="chip" onClick={() => (setLen(undefined), setFrom(undefined), setRegion(undefined), setKind(undefined))}>
              Clear
            </button>
          </>
        )}
      </p>
      {visible.length > 0 ? (
        <ul className="jlist" style={{ marginTop: "var(--s5)" }}>
          {visible.map((e, i) => (
            <JourneyCard key={e.id} e={e} delay={(i % 3) * 120} sizes="(min-width: 1080px) 30vw, (min-width: 640px) 46vw, 92vw" />
          ))}
        </ul>
      ) : (
        <div className="axis stack" style={{ marginTop: "var(--s5)" }}>
          <p className="t-sub">We have not drawn that journey yet.</p>
          <p className="t-shade">Every journey is private and built to order, so this is easily solved: tell us what you want and we will plan and price it.</p>
          <Link className="btn" href="/customize">
            Plan a journey
          </Link>
        </div>
      )}
    </>
  );
}
