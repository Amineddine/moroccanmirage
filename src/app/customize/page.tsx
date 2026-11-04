import type { Metadata } from "next";
import Planner from "@/components/fs/Planner";
import { Crumbs } from "@/components/fs/Blocks";
import { WhatsApp } from "@/components/fs/Btn";
import { regionsByTrip } from "@/lib/catalogue";
import type { RegionId } from "@/data/places";

export const metadata: Metadata = {
  title: "Plan my Morocco trip",
  description:
    "Six quick questions: how long, where you land, what you want to see, pace, season and party size. A written day-by-day plan and a price within 24 hours.",
  alternates: { canonical: "/customize" },
};

/** The planner is the page: no hero in front of it. */
export default function CustomizePage() {
  const map: Record<string, RegionId[]> = {};
  for (const [id, set] of regionsByTrip()) map[id] = [...set];
  return (
    <section className="field field--tight" aria-labelledby="plan-h1">
      <div className="wrap">
        <Crumbs items={[{ name: "Plan my trip", href: "/customize" }]} />
        <div className="shead__row" style={{ margin: "var(--sp-3) 0 var(--sp-4)" }}>
          <h1 id="plan-h1" className="label">
            Plan my own Morocco trip · six questions, then where to send it
          </h1>
          <WhatsApp size="sm" text="Hello, I'd rather plan my Morocco trip by message." label="Rather talk? WhatsApp" />
        </div>
        <Planner regionsByTrip={map} />
      </div>
    </section>
  );
}
