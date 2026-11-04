import type { ReactNode } from "react";
import { Crumbs, type Crumb } from "./Blocks";

/**
 * Every inner page opens the same way: where you are, a sign for a title,
 * and the picture (or plate) straight after it — so on a phone there is
 * always a photograph or a painted sign above the fold, never only text.
 */
export default function PageHead({
  crumbs,
  label,
  title,
  size = "xl",
  lead,
  media,
  wide,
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
    <header className={`phead${wide ? " phead--wide" : ""}`}>
      <div className="wrap phead__in">
        <Crumbs className="phead__crumbs" items={crumbs} />
        <h1 className="phead__title">
          {label && (
            <span className="label" style={{ display: "block", marginBottom: 14 }}>
              {label}
            </span>
          )}
          <span className={`sign sign--${size} snap`} style={{ display: "block" }} data-shade={title}>
            {title}
          </span>
        </h1>
        {media && <div className="phead__media">{media}</div>}
        <div className="phead__body">
          {lead && <p className="lead">{lead}</p>}
          {children}
        </div>
      </div>
    </header>
  );
}
