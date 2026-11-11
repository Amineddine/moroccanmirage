import Link from "next/link";
import { Pic } from "@/components/lime/Ui";
import type { Entry } from "@/lib/catalog";
import { fromPrice } from "@/lib/price";

/** A journey in a list: its photograph, kind, name, length and price, on the axis. */
export default function JourneyCard({ e, sizes, delay = 0, wide }: { e: Entry; sizes: string; delay?: number; wide?: boolean }) {
  return (
    <li className={`jcard${wide ? " jcard--wide" : ""}`}>
      <Link href={e.href} className="jcard__link">
        {e.photo ? (
          <Pic p={e.photo} ratio={wide ? "3 / 2" : "4 / 5"} caption={false} delay={delay} sizes={sizes} />
        ) : (
          <span className="ph jcard__blank" style={{ aspectRatio: wide ? "3 / 2" : "4 / 5" }} aria-hidden="true" />
        )}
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
