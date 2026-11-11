import Link from "next/link";
import type { ReactNode } from "react";
import { BRAND } from "@/data/site";
import { whatsapp } from "@/lib/contact";

type Kind = "carbon" | "cobalt" | "saffron" | "mint" | "white" | "ghost";
/** Lime has two buttons: solid cedar, and quiet. The old colour kinds map onto them. */
const cls = (kind: Kind, _size?: "sm", extra?: string) =>
  ["btn", kind === "carbon" || kind === "saffron" ? "" : kind === "white" ? "btn--light" : "btn--quiet", extra].filter(Boolean).join(" ");

export function Arrow() {
  return null;
}

export function Btn({ href, kind = "carbon", size, className, children }: { href: string; kind?: Kind; size?: "sm"; arrow?: boolean; className?: string; children: ReactNode }) {
  return (
    <Link href={href} className={cls(kind, size, className)}>
      {children}
    </Link>
  );
}

export function WhatsApp({ text, kind = "mint", size, label = "WhatsApp", className }: { text?: string; kind?: Kind; size?: "sm"; label?: string; className?: string }) {
  return (
    <a href={whatsapp(text)} target="_blank" rel="noopener noreferrer" className={cls(kind, size, className)} aria-label={`${label}: message us on WhatsApp at ${BRAND.phone} (opens WhatsApp)`}>
      {label}
    </a>
  );
}

export function Go({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="more">
      {children}
    </Link>
  );
}
