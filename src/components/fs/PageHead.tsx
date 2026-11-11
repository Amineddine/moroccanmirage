import type { CSSProperties, ReactNode } from "react";
import { Crumbs, type Crumb } from "@/components/lime/Ui";

/**
 * The opening of an inner page, in Lime: breadcrumbs, a quiet label, the
 * title on the axis, then the photograph (or plate) and the page's own facts.
 * Same props as before, so every page keeps its words.
 */
export default function PageHead({
  crumbs,
  label,
  title,
  lead,
  media,
  children,
}: {
  crumbs: Crumb[];
  label?: string;
  title: string;
  size?: "xl" | "l" | "long";
  lead?: ReactNode;
  media?: ReactNode;
  wide?: boolean;
  children?: ReactNode;
}) {
  return (
    <header className="phead">
      <div className="wrap axis phead__in">
        <Crumbs items={crumbs} />
        {label && (
          <p className="t-label rv" style={{ "--d": "100ms" } as CSSProperties}>
            {label}
          </p>
        )}
        <h1 className="t-hero rv-lines" style={{ "--d": "200ms" } as CSSProperties}>
          <span className="ln">
            <span>{title}</span>
          </span>
        </h1>
        <span className="rule rv-rule" aria-hidden="true" style={{ "--d": "700ms" } as CSSProperties} />
        {lead && (
          <div className="t-lead t-shade rv" style={{ "--d": "800ms", maxWidth: "36em" } as CSSProperties}>
            {lead}
          </div>
        )}
      </div>
      {media && <div className="wrap phead__media">{media}</div>}
      {children && <div className="wrap wrap--mid axis phead__more">{children}</div>}
    </header>
  );
}
