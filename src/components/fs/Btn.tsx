import Link from "next/link";
import type { ReactNode } from "react";
import { whatsapp } from "@/lib/contact";
import { BRAND } from "@/data/site";

export function Arrow() {
  return (
    <svg className="go__arrow" viewBox="0 0 26 10" fill="none" aria-hidden="true">
      <path d="M0 5h23M19 1l4 4-4 4" stroke="currentColor" strokeWidth="2.4" />
    </svg>
  );
}

type Kind = "carbon" | "cobalt" | "saffron" | "mint" | "white" | "line";

const cls = (kind: Kind, size?: "sm", extra = "") =>
  `btn${kind === "carbon" ? "" : ` btn--${kind}`}${size ? ` btn--${size}` : ""}${extra ? ` ${extra}` : ""}`;

/** A sign-painted button. Internal links use next/link (prefetched in view). */
export function Btn({
  href,
  kind = "carbon",
  size,
  arrow,
  className,
  children,
}: {
  href: string;
  kind?: Kind;
  size?: "sm";
  arrow?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={cls(kind, size, className)}>
      {children}
      {arrow && <Arrow />}
    </Link>
  );
}

/** WhatsApp, opening with a first line already written. */
export function WhatsApp({
  text,
  kind = "mint",
  size,
  label = "WhatsApp",
  className,
}: {
  text?: string;
  kind?: Kind;
  size?: "sm";
  label?: string;
  className?: string;
}) {
  return (
    <a
      href={whatsapp(text)}
      target="_blank"
      rel="noopener noreferrer"
      className={cls(kind, size, className)}
      aria-label={`${label}: message us on WhatsApp at ${BRAND.phone} (opens WhatsApp)`}
    >
      {label}
    </a>
  );
}

/** The plain onward link: words and an arrow that extends toward where it goes. */
export function Go({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="go">
      <span>{children}</span>
      <Arrow />
    </Link>
  );
}
