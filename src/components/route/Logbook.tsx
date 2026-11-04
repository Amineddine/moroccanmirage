import RouteMap, { labelFor, stopFractions } from "./RouteMap";
import LogbookSync from "./LogbookSync";
import { Opening, type LedgerEntry } from "@/components/plane/Plane";
import { dayMarks, type RouteLine } from "@/lib/routes";

export type LogDay = {
  day: number;
  eyebrow: string;
  title: string;
  body: string;
  ledger: LedgerEntry[];
  image?: { src: string; alt: string };
  flag?: boolean;
};

/**
 * The logbook — how an itinerary is read.
 *
 * Days run down the left as entries: a large condensed numeral, the day's own
 * copy, a small ledger, and a photograph at the size a day deserves (not a
 * full-bleed poster per day, which is what made these pages 30,000px long).
 * Beside them a sticky map inks the route as you read, day by day, with the
 * node for where today ends lit. On a phone the map becomes a slim sticky bar
 * over the entries, with the same caption.
 */
export default function Logbook({
  id,
  route,
  days,
  label,
}: {
  id: string;
  route: RouteLine;
  days: LogDay[];
  label: string;
}) {
  const fr = stopFractions(route.stops);
  const marks = dayMarks(route, fr).map((m, i) => ({
    ...m,
    label: `Day ${String(i + 1).padStart(2, "0")} · ${labelFor(m.stop)}`,
  }));
  const stops = route.stops.map((s, i) => ({ id: s, frac: fr[i] }));
  const mapId = `${id}-map`;

  return (
    <section className="log" id={id} aria-label="Day by day">
      <aside className="log__aside">
        <div className="log__sticky">
          <RouteMap
            id={mapId}
            lines={[
              { id: `${route.id}-whole`, stops: route.stops, tone: "ghost", weight: 3 },
              { id: route.id, stops: route.stops, tone: "hot", weight: 3.4 },
            ]}
            draw="scroll"
            label={label}
            className="log__map"
          />
          <p className="log__now">
            <span className="log__now-k">On the route</span>
            <span data-log-now>{`${days.length} days · ${labelFor(route.stops[0])} → ${labelFor(route.stops[route.stops.length - 1])}`}</span>
          </p>
        </div>
      </aside>

      <ol className="log__days">
        {days.map((d, i) => (
          <li key={d.day} className="log__day" data-log-day={i}>
            <p className="log__num" aria-hidden="true">
              {String(d.day).padStart(2, "0")}
            </p>
            <div className="log__body">
              <p className="log__eyebrow rise">{d.eyebrow}</p>
              <h2 className="log__title mirage">{d.title}</h2>
              <p className="log__text rise">{d.body}</p>
              {d.ledger.length > 0 && (
                <dl className="log__ledger rise">
                  {d.ledger.map((e) => (
                    <div key={e.label}>
                      <dt>{e.label}</dt>
                      <dd>{e.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {d.image && (
                <Opening
                  src={d.image.src}
                  alt={d.image.alt}
                  size="small"
                  flag={d.flag}
                  sizes="(min-width: 1100px) 36vw, (min-width: 700px) 60vw, 92vw"
                />
              )}
            </div>
          </li>
        ))}
      </ol>

      <LogbookSync rootId={id} mapId={mapId} marks={marks} stops={stops} />
    </section>
  );
}
