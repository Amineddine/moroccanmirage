import type { ReactNode } from "react";

type Size = "xl" | "l" | "m" | "s" | "long";

/**
 * The sign: one giant word (or a few), Big Shoulders 900 in capitals, with a
 * hard drop shade that follows the sun. `text` must be the visible words — it
 * is copied into the shade layer, which is hidden from assistive tech.
 */
export default function Sign({
  as: Tag = "h2",
  size = "l",
  text,
  className = "",
  id,
  snap = true,
  children,
}: {
  as?: "h1" | "h2" | "h3" | "p" | "span";
  size?: Size;
  text: string;
  className?: string;
  id?: string;
  snap?: boolean;
  children?: ReactNode;
}) {
  return (
    <Tag id={id} className={`sign sign--${size}${snap ? " snap" : ""}${className ? ` ${className}` : ""}`} data-shade={text}>
      {children ?? text}
    </Tag>
  );
}
