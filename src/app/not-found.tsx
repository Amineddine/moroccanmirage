import Link from "next/link";
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Pic } from "@/components/lime/Ui";
import { photo } from "@/lib/photos";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

/** A quiet 404: the address no longer leads anywhere, and three roads that do. */
export default function NotFound() {
  const p = photo("/photos/dji-0579.jpg");
  return (
    <section className="lost">
      <div className="wrap lost__in">
        <p className="t-label rv">Page not found</p>
        <h1 className="t-hero rv-lines" style={{ "--d": "150ms" } as CSSProperties}>
          <span className="ln">
            <span>No road leads here</span>
          </span>
        </h1>
        <span className="rule rv-rule" aria-hidden="true" style={{ "--d": "600ms" } as CSSProperties} />
        <p className="t-lead lost__post rv" style={{ "--d": "700ms" } as CSSProperties}>
          The address may have changed when the site was redrawn. Every journey, place and story is still here.
        </p>
        <div className="row row--center rv" style={{ "--d": "850ms" } as CSSProperties}>
          <Link className="btn" href="/tours">
            See the journeys
          </Link>
          <Link className="btn btn--quiet" href="/customize">
            Plan a journey
          </Link>
          <Link className="more" href="/">
            Home
          </Link>
        </div>
        {p && (
          <div style={{ width: "min(100%, 980px)", marginTop: "var(--s6)" }}>
            <Pic p={p} ratio="21 / 9" sizes="(min-width: 1000px) 980px, 92vw" caption="Dune ripples from above, Erg Chebbi" />
          </div>
        )}
      </div>
    </section>
  );
}
