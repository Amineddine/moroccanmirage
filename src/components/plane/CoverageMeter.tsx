import type { CoverageMetric } from "@/lib/catalogue";

/**
 * Coverage meter — declares the gap once per page, with exact counts, instead of
 * marking it on every item. A number is harder to skim past than a texture, and
 * this is the only place on the site that reports how documented the catalogue
 * actually is. It stays after launch.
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
