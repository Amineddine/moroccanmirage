import Image from "next/image";
import type { Photo } from "@/lib/photos";
import { COORDS } from "@/data/geo";

/**
 * A real photograph, cut hard into its slot. `priority` pictures (the one that
 * may be the LCP) never animate; everything else rises into place as it
 * scrolls in, on supported browsers only.
 */
export function PhotoBox({
  p,
  ratio = "wide",
  sizes,
  priority,
  caption,
  className = "",
}: {
  p: Photo;
  ratio?: "wide" | "tall" | "square";
  sizes: string;
  priority?: boolean;
  caption?: string | false;
  className?: string;
}) {
  return (
    <figure className={`photo photo--${ratio}${priority ? "" : " rise"}${className ? ` ${className}` : ""}`}>
      <div className="photo__frame">
        <Image
          src={p.src}
          alt={p.alt}
          width={p.width}
          height={p.height}
          sizes={sizes}
          priority={priority}
          fetchPriority={priority ? "high" : undefined}
        />
      </div>
      {caption !== false && <figcaption>{caption ?? p.caption}</figcaption>}
    </figure>
  );
}

const fmt = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(2)}° ${v >= 0 ? pos : neg}`;

/**
 * The plate: what a place gets instead of a picture until a real photograph
 * of it exists. A painted sign — the name huge, where it is, one true fact,
 * and tonight's sunset there (filled in live by SunScript). Decorative: the
 * same facts are always in the page's own text, so it is hidden from
 * assistive tech.
 */
export function Plate({
  id,
  name,
  kicker,
  fact,
  shape = "wide",
  tone = "saffron",
  className = "",
}: {
  id: string;
  name: string;
  kicker?: string;
  fact?: string;
  shape?: "wide" | "tall" | "square";
  tone?: "saffron" | "cobalt" | "carbon";
  className?: string;
}) {
  const c = COORDS[id];
  return (
    <div className={`plate plate--${shape}${tone === "saffron" ? "" : ` plate--${tone}`}${className ? ` ${className}` : ""}`} aria-hidden="true">
      <div className="plate__top label">
        <span>{kicker}</span>
        {c && <span className="num">{fmt(c[0], "N", "S")} · {fmt(c[1], "E", "W")}</span>}
      </div>
      <p className="sign plate__name" data-shade={name}>
        {name}
      </p>
      <div className="plate__foot">
        {fact && <span className="plate__fact">{fact}</span>}
        {c && (
          <span className="plate__fact">
            Sunset tonight{" "}
            <span className="num" data-live="sunset" data-at={`${c[0]},${c[1]}`} suppressHydrationWarning>
              —
            </span>
          </span>
        )}
      </div>
    </div>
  );
}
