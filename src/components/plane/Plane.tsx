import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Direction A — The Wall and the Opening.
 *
 * Moroccan building is massive wall pierced by few, large openings. So the site is
 * big quiet planes of cream and ink, and every photograph is a full, uncropped
 * opening cut into one. Scale contrast is the whole design: an almost-empty plane
 * with the name set very large, then an image at full width in its own ratio.
 *
 * Two rules this replaces, both of which were cutting content off:
 *   - no clip masks. An image is a rectangle in its own aspect ratio, uncropped.
 *   - no line clamping. If a blurb does not fit, the copy gets edited.
 *
 * Type scales with `cqi` against the plane, not `vw` against the window — a plane
 * in a narrow column and a plane in a full page are the same component at two sizes.
 */

export type LedgerEntry = { label: string; value: string; missing?: boolean };

export function Plane({
  children,
  alt,
  className = "",
}: {
  children: ReactNode;
  alt?: boolean;
  className?: string;
}) {
  return <div className={`plane${alt ? " plane--alt" : ""} ${className}`}>{children}</div>;
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="plane__eyebrow rise">
      <i aria-hidden>✦</i>
      {children}
    </p>
  );
}

export function PlaneTitle({ children, as = "h2" }: { children: ReactNode; as?: "h1" | "h2" | "h3" }) {
  const Tag = as;
  return <Tag className="plane__title rise">{children}</Tag>;
}

export function Blurb({ children }: { children: ReactNode }) {
  return <p className="plane__blurb rise">{children}</p>;
}

/** Permanent furniture. Product stays unhideable because this is architecture, not decoration. */
export function Ledger({ entries }: { entries: LedgerEntry[] }) {
  if (entries.length === 0) return null;
  return (
    <dl className="ledger rise">
      {entries.map((e) => (
        <div key={e.label}>
          <dt>{e.label}</dt>
          <dd className={e.missing ? "is-missing" : undefined}>{e.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * The opening. Full container width, the image's own aspect ratio, never cropped.
 * `width`/`height` come from the intrinsic file so the box is reserved before load —
 * zero CLS without forcing a ratio on the picture.
 */
export function Opening({
  src,
  alt,
  caption,
  placeholder,
  priority,
  width = 1536,
  height = 1024,
}: {
  src: string;
  alt: string;
  caption?: string;
  placeholder?: boolean;
  priority?: boolean;
  width?: number;
  height?: number;
}) {
  return (
    <>
      <figure className="opening reveal">
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes="100vw"
          priority={priority}
          className="opening__img"
        />
        {placeholder && <figcaption className="opening__flag">Placeholder photograph</figcaption>}
      </figure>
      {caption && <p className="opening__cap">{caption}</p>}
    </>
  );
}

/** A plane and its opening, as one unit. The rhythm of the whole site. */
export function Pair({
  eyebrow,
  title,
  href,
  blurb,
  ledger,
  image,
  caption,
  placeholder,
  priority,
  alt,
  action,
}: {
  eyebrow: string;
  title: string;
  href?: string;
  blurb?: string;
  ledger?: LedgerEntry[];
  image: { src: string; alt: string };
  caption?: string;
  placeholder?: boolean;
  priority?: boolean;
  alt?: boolean;
  action?: string;
}) {
  const heading = href ? (
    <Link href={href} className="plane__link">
      {title}
    </Link>
  ) : (
    title
  );

  return (
    <section className="pair">
      <Plane alt={alt}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <PlaneTitle>{heading}</PlaneTitle>
        {blurb && <Blurb>{blurb}</Blurb>}
        {ledger && <Ledger entries={ledger} />}
        {href && action && (
          <p className="rise">
            <Link href={href} className="plane__cta">
              {action}
            </Link>
          </p>
        )}
      </Plane>
      <Opening
        src={image.src}
        alt={image.alt}
        caption={caption}
        placeholder={placeholder}
        priority={priority}
      />
    </section>
  );
}
