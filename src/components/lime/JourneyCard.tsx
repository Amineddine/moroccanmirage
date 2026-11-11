import Link from "next/link";
import { Pic } from "@/components/lime/Ui";
import type { Entry } from "@/lib/catalog";
import { fromPrice } from "@/lib/price";
import outline from "@/generated/outline.json";

/**
 * A journey in a list: its photograph, kind, name, length and price, on the
 * axis. The journey's own route is engraved in the corner of the photograph:
 * it draws itself as the card arrives and lights up under the pointer.
 */
export default function JourneyCard({ e, sizes, delay = 0, wide }: { e: Entry; sizes: string; delay?: number; wide?: boolean }) {
  return (
    <li className={`jcard${wide ? " jcard--wide" : ""}`}>
      <Link href={e.href} className="jcard__link">
        <span className="jcard__ph">
          {e.photo ? (
            <Pic p={e.photo} ratio={wide ? "3 / 2" : "4 / 5"} caption={false} delay={delay} sizes={sizes} />
          ) : (
            <span className="ph jcard__blank" style={{ aspectRatio: wide ? "3 / 2" : "4 / 5" }} aria-hidden="true" />
          )}
          {e.sketch && (
            <svg className="jcard__map rv-draw" viewBox={outline.viewBox.join(" ")} aria-hidden="true" style={{ "--d": `${delay + 700}ms` } as React.CSSProperties}>
              <path d={outline.d} className="jcard__land" />
              <path d={e.sketch} pathLength={1} className="jcard__halo" />
              <path d={e.sketch} pathLength={1} className="jcard__route" />
            </svg>
          )}
        </span>
        <span className="jcard__kind">{e.kindLabel}</span>
        <span className="jcard__name">{e.name}</span>
        <span className="jcard__meta">
          {e.days} days, {e.route}
        </span>
        <span className="jcard__price">{e.price ? fromPrice(e.price) : "Priced for your group"}</span>
      </Link>
    </li>
  );
}
