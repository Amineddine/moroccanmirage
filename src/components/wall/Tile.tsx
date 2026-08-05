import Image from "next/image";
import Link from "next/link";

/**
 * The day tile — the whole system. One tile is one place, one itinerary or one day.
 *
 * The photograph is clipped by the keyhole arch from the logo, flush to the tile's
 * left, right and bottom edges, so only the two top spandrels show the ground. A row
 * of them reads as an arcade rather than as a row of stickers.
 *
 * Absence is drawn, never omitted — see `missing` on TileLine. The one exception is
 * price: only the Grand Traverse has one, so its absence is the normal condition and
 * is never rendered as a gap.
 */

export type TileLine = { label: string; value: string; missing?: boolean; note?: string };

export type TileProps = {
  eyebrow: string;
  title: string;
  href?: string;
  image: { src: string; alt: string };
  /** AI-generated, awaiting real photography. Renders the flag. */
  placeholder?: boolean;
  blurb?: string;
  lines?: TileLine[];
  chips?: readonly string[];
  footLeft?: string;
  /** The only priced product. Everything else omits this entirely. */
  price?: string;
  wide?: boolean;
  alt?: boolean;
  /** Eager-load above-the-fold tiles; everything else is lazy. */
  priority?: boolean;
};

export default function Tile({
  eyebrow,
  title,
  href,
  image,
  placeholder,
  blurb,
  lines,
  chips,
  footLeft,
  price,
  wide,
  alt,
  priority,
}: TileProps) {
  const body = (
    <>
      <div className="tile__plate">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={wide ? "(min-width: 760px) 50vw, 92vw" : "(min-width: 760px) 25vw, 46vw"}
          className="object-cover"
          priority={priority}
        />
        {placeholder && <span className="tile__flag">Placeholder</span>}
      </div>

      <div className="tile__body">
        <p className="tile__eyebrow">
          <span aria-hidden className="tile__star">
            ✦
          </span>
          {eyebrow}
        </p>
        <h3 className="tile__title">{title}</h3>

        {blurb && <p className="tile__blurb">{blurb}</p>}

        {lines && lines.length > 0 && (
          <p className="tile__data">
            {lines.map((l) => (
              <span key={l.label}>
                <b>{l.label}</b>{" "}
                {l.missing ? <span className="tile__missing">{l.value}</span> : l.value}
                {l.note && <span className="tile__missing"> {l.note}</span>}
              </span>
            ))}
          </p>
        )}

        {chips && chips.length > 0 && (
          <ul className="tile__chips">
            {chips.slice(0, 3).map((c) => (
              <li key={c} className="tile__chip">
                {c}
              </li>
            ))}
          </ul>
        )}

        {(footLeft || price) && (
          <div className="tile__foot">
            <span>{footLeft}</span>
            {price && <span className="tile__price">{price}</span>}
          </div>
        )}
      </div>
    </>
  );

  const className = `tile${wide ? " tile--wide" : ""}${alt ? " tile--alt" : ""}`;

  return href ? (
    <li className="tile__cell">
      <Link href={href} className={className}>
        {body}
      </Link>
    </li>
  ) : (
    <li className="tile__cell">
      <article className={className}>{body}</article>
    </li>
  );
}
