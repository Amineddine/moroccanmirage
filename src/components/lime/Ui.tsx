import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { Photo } from "@/lib/photos";
import { SITE_URL } from "@/data/site";

/* ── Structured data ──────────────────────────────────────────────────── */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

/* ── Photographs ──────────────────────────────────────────────────────── */
type PhotoProps = {
  p: Photo;
  sizes: string;
  /** "native" shows the whole frame at its own proportions; a ratio crops to it. */
  ratio?: "native" | string;
  priority?: boolean;
  /** Rise out of shade when it comes into view. */
  reveal?: boolean;
  /** A very slow drift as the page scrolls (large photographs only). */
  depth?: boolean;
  caption?: ReactNode | false;
  className?: string;
  delay?: number;
  position?: string;
};

export function Pic({ p, sizes, ratio = "native", priority, reveal = true, depth, caption, className = "", delay, position }: PhotoProps) {
  const native = ratio === "native";
  const style = {
    ...(native ? {} : { aspectRatio: ratio }),
    ...(delay ? { "--d": `${delay}ms` } : {}),
  } as CSSProperties;
  const cls = ["ph", native ? "ph--native" : "", reveal && !priority ? "rv-ph" : "", depth ? "depth" : "", className].filter(Boolean).join(" ");
  const img = (
    <div className={cls} style={style}>
      <Image
        src={p.src}
        alt={p.alt}
        width={p.width}
        height={p.height}
        sizes={sizes}
        priority={priority}
        style={position ? { objectPosition: position } : undefined}
      />
    </div>
  );
  if (caption === false) return img;
  return (
    <figure className="pic">
      {img}
      <figcaption className="ph__cap">{caption ?? p.caption}</figcaption>
    </figure>
  );
}

/* ── Headings that arrive line by line through a fine mask ────────────── */
export function Lines({
  as: Tag = "h2",
  lines,
  className = "t-title",
  id,
  delay,
}: {
  as?: "h1" | "h2" | "h3" | "p";
  lines: string[];
  className?: string;
  id?: string;
  delay?: number;
}) {
  return (
    <Tag id={id} className={`${className} rv-lines`} style={delay ? ({ "--d": `${delay}ms` } as CSSProperties) : undefined}>
      {lines.map((l, i) => (
        <span key={i} className="ln" style={{ "--l": i } as CSSProperties}>
          <span>{l}</span>
        </span>
      ))}
    </Tag>
  );
}

/* ── The hero: a full-bleed photograph opened like shutters at noon ───── */
export function Hero({
  p,
  children,
  caption,
  short,
  quick,
  position = "50% 40%",
  below,
  overlay,
  sky,
}: {
  p: Photo;
  children: ReactNode;
  caption?: string | false;
  short?: boolean;
  quick?: boolean;
  position?: string;
  /** Copy sits below the photograph rather than on its sky. */
  below?: boolean;
  /** Drawn over the photograph, under the copy (the home page's map). */
  overlay?: ReactNode;
  /** The photograph has a clear, light sky: the copy stays dark and needs no shade. */
  sky?: boolean;
}) {
  return (
    <section className={`hero${short ? " hero--short" : ""}${quick ? " hero--quick" : ""}${below ? " hero--below" : ""}${sky ? " hero--sky" : ""}`}>
      <div className="hero__ph">
        <Image src={p.src} alt={p.alt} fill priority sizes="100vw" style={{ objectPosition: position }} />
        {!sky && !below && <div className="hero__scrim" aria-hidden="true" />}
        <div className="hero__shade" aria-hidden="true" />
        {overlay}
        {caption !== false && !below && <p className="hero__cap">{caption ?? p.caption}</p>}
        {!below && <span className="hero__axis" aria-hidden="true" />}
      </div>
      <div className="hero__copy">{children}</div>
    </section>
  );
}

/* ── Breadcrumbs, with their BreadcrumbList ───────────────────────────── */
export type Crumb = { name: string; href: string };
export function Crumbs({ items }: { items: Crumb[] }) {
  const all = [{ name: "Home", href: "/" }, ...items];
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${SITE_URL}${c.href === "/" ? "" : c.href}` })),
        }}
      />
      <nav aria-label="Breadcrumb">
        <ol className="crumbs">
          {all.map((c, i) => (
            <li key={c.href}>
              {i === all.length - 1 ? <span aria-current="page">{c.name}</span> : <Link href={c.href}>{c.name}</Link>}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}

/* ── Facts on the axis ────────────────────────────────────────────────── */
export function Facts({ items }: { items: { k: string; v: ReactNode }[] }) {
  return (
    <dl className="facts">
      {items.map((f) => (
        <div key={f.k}>
          <dt>{f.k}</dt>
          <dd>{f.v}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ── Questions, with their FAQPage ────────────────────────────────────── */
export type Qa = { q: string; a: string };
export const faqLd = (items: readonly Qa[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })),
});
export function Faq({ items, withLd = true }: { items: readonly Qa[]; withLd?: boolean }) {
  return (
    <>
      {withLd && <JsonLd data={faqLd(items)} />}
      <div className="faq">
        {items.map((x) => (
          <details key={x.q}>
            <summary>{x.q}</summary>
            <div>
              <p>{x.a}</p>
            </div>
          </details>
        ))}
      </div>
    </>
  );
}

/* ── A section heading on the axis, with its hairline ─────────────────── */
export function Head({ title, lead, id, as = "h2" }: { title: string | string[]; lead?: ReactNode; id?: string; as?: "h1" | "h2" }) {
  const lines = Array.isArray(title) ? title : [title];
  return (
    <div className="axis stack">
      <Lines as={as} id={id} lines={lines} className={as === "h1" ? "t-hero" : "t-title"} />
      <span className="rule rv-rule" aria-hidden="true" style={{ "--d": "500ms" } as CSSProperties} />
      {lead && <p className="t-lead t-shade rv" style={{ "--d": "600ms" } as CSSProperties}>{lead}</p>}
    </div>
  );
}
