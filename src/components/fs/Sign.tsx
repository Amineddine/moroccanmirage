import type { ReactNode } from "react";

type Size = "xl" | "l" | "m" | "s";

/** A section title in Lime: Ysabeau set light, arriving through a fine mask. */
export default function Sign({
  as: Tag = "h2",
  size = "l",
  text,
  className = "",
  id,
}: {
  as?: "h1" | "h2" | "h3" | "p" | "span";
  size?: Size;
  text: string;
  className?: string;
  id?: string;
  snap?: boolean;
  children?: ReactNode;
}) {
  const cls = size === "xl" || size === "l" ? "t-title" : "t-sub";
  return (
    <Tag id={id} className={`${cls} rv-lines ${className}`}>
      <span className="ln">
        <span>{text}</span>
      </span>
    </Tag>
  );
}
