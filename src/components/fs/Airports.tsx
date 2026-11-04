import Link from "next/link";
import Sign from "./Sign";
import { Arrow } from "./Btn";
import { CITY_IDS } from "@/data/tours";
import { CITY_META } from "@/lib/catalogue";
import { AIRPORTS } from "@/data/plain";
import { tripName } from "@/data/names";
import { allRoutes } from "@/lib/routes";

/**
 * The four arrival airports as four painted panels. With `list`, each panel
 * carries every trip that starts there (the homepage); without it, a count
 * and one link onward (the 404, where it is a way back onto the road).
 */
export default function Airports({ list = true, as: H = "h3" }: { list?: boolean; as?: "h2" | "h3" }) {
  const routes = allRoutes();
  return (
    <div className="airports">
      {CITY_IDS.map((c) => {
        const rs = routes.filter((r) => r.city === c);
        const span = `${Math.min(...rs.map((r) => r.days))}–${Math.max(...rs.map((r) => r.days))} days`;
        return (
          <article key={c} className="airport">
            <p className="airport__code">
              {AIRPORTS[c].code} · {AIRPORTS[c].name}
            </p>
            <H>
              <Link href={`/tours/${c}`} className="airport__link">
                <Sign as="span" size="m" text={CITY_META[c].name} />
              </Link>
            </H>
            <p className="label">
              {rs.length} trips · {span}
            </p>
            {list ? (
              <ul className="airport__list">
                {rs.map((r) => (
                  <li key={r.id}>
                    <Link href={r.href}>
                      <b className="num">{r.days}d</b>
                      <span>{tripName(r.id, r.title)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <Link href={`/tours/${c}`} className="go airport__go">
                <span>Trips from {CITY_META[c].name}</span>
                <Arrow />
              </Link>
            )}
          </article>
        );
      })}
    </div>
  );
}
