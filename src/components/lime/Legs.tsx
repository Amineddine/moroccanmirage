"use client";

import { fmtDist, useUnits } from "@/components/lime/mapkit";
import type { LegView } from "@/lib/trip";

/** The line style each mode has on the map, drawn small beside its words. */
export const KEY: Record<string, React.ReactNode> = {
  road: <path d="M1 4H27" stroke="currentColor" strokeWidth="1.7" />,
  rail: (
    <>
      <path d="M1 4H27" stroke="currentColor" strokeWidth="1.1" />
      <path d="M1 4H27" stroke="currentColor" strokeWidth="5" strokeDasharray=".9 6.5" />
    </>
  ),
  foot: <path d="M2 4H27" stroke="currentColor" strokeWidth="1.9" strokeDasharray="0 3.6" strokeLinecap="round" />,
  camel: <path d="M1 4H27" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 3 0 3" strokeLinecap="round" />,
  track: <path d="M1 4H27" stroke="currentColor" strokeWidth="1.4" strokeDasharray="4 2.5" />,
};
const WORD: Record<string, string> = { road: "By road", rail: "By rail", foot: "On foot", camel: "By camel", track: "Desert track" };

export function LegKey({ mode }: { mode: string }) {
  return (
    <svg className="key" viewBox="0 0 28 8" aria-hidden="true" fill="none">
      {KEY[mode]}
    </svg>
  );
}

/** "By rail, 190 mi, 10–12 h", in the unit the reader chose. Walking is counted in hours, never in road distance. */
export function LegLine({ l }: { l: LegView }) {
  const [u] = useUnits();
  const parts = [WORD[l.mode]];
  if (l.mode === "foot") parts.push(l.hours ?? l.time ?? "");
  else {
    if (l.km) parts.push(`${l.estimate ? "about " : ""}${fmtDist(l.km, u)}${l.loop ? " there and back" : l.each ? " each way" : ""}`);
    if (l.time) parts.push(l.each && !l.km ? `${l.time} each way` : l.time);
  }
  return (
    <>
      <LegKey mode={l.mode} />
      <span>{parts.filter(Boolean).join(", ")}</span>
    </>
  );
}
