import { Pic } from "@/components/lime/Ui";
import type { Photo } from "@/lib/photos";
import { COORDS } from "@/data/geo";

/** A photograph in Lime: shown whole in a frame of its own proportions, rising out of shade. */
export function PhotoBox({ p, ratio = "wide", sizes, priority, caption, className = "" }: { p: Photo; ratio?: "wide" | "tall" | "square"; sizes: string; priority?: boolean; caption?: string | false; className?: string }) {
  const r = ratio === "tall" ? "4 / 5" : ratio === "square" ? "1 / 1" : "native";
  return <Pic p={p} ratio={r} sizes={sizes} priority={priority} caption={caption} className={className} />;
}

const fmt = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(2)}° ${v >= 0 ? pos : neg}`;

/**
 * Where we hold no photograph of a place, a plain plate says so: its name and
 * where it is, on plaster. Never a borrowed picture.
 */
export function Plate({ id, name, kicker, fact, shape = "wide", className = "" }: { id: string; name: string; kicker?: string; fact?: string; shape?: "wide" | "tall" | "square"; tone?: string; className?: string }) {
  const c = COORDS[id];
  return (
    <figure className={`plate plate--${shape} ${className}`}>
      <div className="plate__in">
        {kicker && <p className="t-label">{kicker}</p>}
        <p className="plate__name">{name}</p>
        {c && <p className="t-cap t-num">{`${fmt(c[0], "N", "S")}, ${fmt(c[1], "E", "W")}`}</p>}
        {fact && <p className="t-small t-shade">{fact}</p>}
      </div>
      <figcaption className="ph__cap">No photograph of our own yet</figcaption>
    </figure>
  );
}
