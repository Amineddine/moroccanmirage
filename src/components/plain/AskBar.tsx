"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BRAND } from "@/data/site";

/**
 * The phone-only bar along the bottom: the two things a reader on a small
 * screen wants within thumb's reach after scrolling an itinerary — ask for a
 * price, or talk to a person now.
 *
 * It stands down on the pages that already are the form, so it never covers
 * the thing it is pointing at.
 */
const WHATSAPP = `https://wa.me/${BRAND.phoneHref.replace(/[^\d]/g, "")}`;

export default function AskBar() {
  const pathname = usePathname();
  if (pathname === "/contact" || pathname === "/customize") return null;

  return (
    <div className="askbar">
      <Link href="/contact" className="askbar__main">
        Get a quote
      </Link>
      <a
        className="askbar__alt"
        href={WHATSAPP}
        target="_blank"
        rel="noopener noreferrer"
        data-no-horizon
        aria-label={`Message us on WhatsApp at ${BRAND.phone}`}
      >
        WhatsApp
      </a>
    </div>
  );
}
