"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { whatsapp } from "@/lib/contact";
import { BRAND } from "@/data/site";

/**
 * Phones and tablets: the three booking paths, always one thumb away. On the
 * planner and on the quote form, the path you are already on stands down so
 * the bar never points at the page you are reading.
 */
export default function Book() {
  const pathname = usePathname();
  return (
    <nav className="book" aria-label="Book a trip">
      {pathname !== "/customize" && (
        <Link href="/customize" className="book__plan">
          Plan my trip
        </Link>
      )}
      {pathname !== "/contact" && (
        <Link href="/contact" className="book__price">
          Get my price
        </Link>
      )}
      <a
        href={whatsapp("Hello, I'm looking at a private tour of Morocco and have a question.")}
        className="book__wa"
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`WhatsApp: message us at ${BRAND.phone} (opens WhatsApp)`}
      >
        WhatsApp
      </a>
    </nav>
  );
}
