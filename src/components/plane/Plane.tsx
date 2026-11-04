import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { dims } from "@/data/image-sizes";

/**
 * The Route — built on the old Wall-and-Opening primitives.
 *
 * Planes are the quiet limestone fields; the photographs are openings in them,
 * shown in their own ratio and never cropped. What changed with the Route: an
 * opening is sized to its job (a day in a logbook is not a poster), titles are
 * the "mirage" display voice that resolves across the width axis, and anything
 * the reader might act on carries the arrow that extends.
 *
 * Earlier notes, still true:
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

/** The eyebrow's mark is a route node, drawn in CSS — the `<i>` stays empty. */
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="plane__eyebrow rise">
      <i aria-hidden />
      {children}
    </p>
  );
}

export function PlaneTitle({
  children,
  as = "h2",
  className = "",
}: {
  children: ReactNode;
  as?: "h1" | "h2" | "h3";
  className?: string;
}) {
  const Tag = as;
  return <Tag className={`plane__title mirage ${className}`}>{children}</Tag>;
}

/**
 * The generated-image flag. PHOTOGRAPHY-GAP.md: most of the southern route has
 * no real photograph yet, and the site says so on the picture itself rather than
 * passing a generation off as the place.
 */
export const isGenerated = (src: string) => src.startsWith("/generated/");

export function PhotoFlag({ show }: { show?: boolean }) {
  if (!show) return null;
  return <span className="photo-flag">Generated image</span>;
}

export function Blurb({ children }: { children: ReactNode }) {
  return <p className="plane__blurb rise">{children}</p>;
}


/** The long thin arrow used on every onward link. */
export function Arrow() {
  return (
    <svg width="26" height="8" viewBox="0 0 26 8" fill="none" aria-hidden="true">
      <path d="M0 4h24M21 1l3.5 3-3.5 3" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

/**
 * A section masthead.
 *
 * Two columns: what this section is on the left, at display size, and what it
 * contains plus the way into it on the right. A hairline closes it.
 *
 * The `more` link lives here rather than after the content on purpose. Every
 * index section used to end with a lone button in a plane of its own — five of
 * them on the home page, each spending a full section to deliver one link, and
 * all of them landing after the reader had already decided. Putting it in the
 * masthead removes those sections outright and puts the link where the eye
 * already is.
 */
export function SectionHead({
  eyebrow,
  title,
  blurb,
  more,
  as = "h2",
}: {
  eyebrow: string;
  title: ReactNode;
  blurb?: ReactNode;
  more?: { href: string; label: string };
  as?: "h1" | "h2" | "h3";
}) {
  return (
    <div className="plane plane--head">
      <div className="head__l">
        <Eyebrow>{eyebrow}</Eyebrow>
        <PlaneTitle as={as}>{title}</PlaneTitle>
      </div>
      <div className="head__r">
        {blurb && <p className="plane__blurb rise">{blurb}</p>}
        {more && (
          <Link href={more.href} className="plane__more rise">
            <span>{more.label}</span>
            <Arrow />
          </Link>
        )}
      </div>
    </div>
  );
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
 * The opening. The image's own aspect ratio, never cropped; `width`/`height` come
 * from the generated size manifest so the box is reserved before load — zero CLS
 * without forcing a ratio on the picture.
 *
 * `size` is the job the picture is doing: "full" runs the plane's width (rare
 * now), "inset" sits in the reading column, "small" is a day in a logbook.
 */
export function Opening({
  src,
  alt,
  caption,
  priority,
  size = "inset",
  flag,
  sizes,
}: {
  src: string;
  alt: string;
  caption?: string;
  priority?: boolean;
  size?: "full" | "inset" | "small";
  flag?: boolean;
  sizes?: string;
}) {
  const { width, height } = dims(src);
  return (
    <figure className={`opening opening--${size}`}>
      <span className="opening__frame reveal">
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes={sizes ?? (size === "full" ? "100vw" : size === "inset" ? "(min-width: 1100px) 60vw, 94vw" : "(min-width: 900px) 34vw, 92vw")}
          priority={priority}
          className="opening__img"
        />
        <PhotoFlag show={flag} />
      </span>
      {caption && <figcaption className="opening__cap">{caption}</figcaption>}
    </figure>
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
        priority={priority}
      />
    </section>
  );
}
