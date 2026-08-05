import type { ReactNode } from "react";
import type { CoverageMetric } from "@/lib/catalogue";

/** The tessellation. Gold hairline grout, four columns to two, no rounded corners. */
export function Wall({ children, columns = 4 }: { children: ReactNode; columns?: 4 | 2 }) {
  return <ul className={`wall${columns === 2 ? " wall--2" : ""}`}>{children}</ul>;
}

/** Day-ordered stack for an itinerary. A grid is for scanning; a route is read in sequence. */
export function Stack({ children }: { children: ReactNode }) {
  return <ul className="stack-wall">{children}</ul>;
}

/**
 * Coverage meter — declares the gap once per wall, with exact counts, instead of
 * drawing it on every tile. A number is harder to skim past than a texture, and
 * this is the only place on the site that reports how documented the catalogue is.
 * It stays after launch.
 */
export function CoverageMeter({ metrics }: { metrics: CoverageMetric[] }) {
  return (
    <div className="meter">
      {metrics.map((m) => {
        const pct = Math.round((m.have / m.total) * 100);
        return (
          <div key={m.label} className="meter__m">
            <span className="meter__lab">
              {m.label}
              <b>
                {m.have}/{m.total}
              </b>
            </span>
            <span
              className="meter__bar"
              role="meter"
              aria-valuenow={m.have}
              aria-valuemin={0}
              aria-valuemax={m.total}
              aria-valuetext={`${m.label}: ${m.have} of ${m.total}`}
            >
              <i style={{ width: `${pct}%` }} />
            </span>
          </div>
        );
      })}
      <span className="meter__note">Catalogue coverage</span>
    </div>
  );
}

/** How many tiles each region holds — the wall's own honesty about its balance. */
export function RegionRail({ counts }: { counts: { name: string; n: number }[] }) {
  return (
    <div className="rail">
      {counts.map((c) => (
        <span key={c.name}>
          {c.name} <b>{c.n}</b>
        </span>
      ))}
    </div>
  );
}
