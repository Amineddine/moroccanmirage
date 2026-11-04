import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE_URL } from "@/data/site";
import Navbar from "@/components/nav/Navbar";
import Footer from "@/components/nav/Footer";
import RevealScript from "@/components/plane/Reveal";
import Horizon from "@/components/motion/Horizon";
import AskBar from "@/components/plain/AskBar";

/*
 * Type is one variable family — Archivo — worked across its width axis, and
 * the @font-face pair lives in globals.css rather than here.
 *
 * next/font is not used for it on purpose: that API generates its own
 * @font-face and gives no way to declare `font-stretch: 62% 125%`, without
 * which the browser will not let the width axis be driven at all. The width
 * axis is the entire type system, so it wins over the convenience.
 */

const DESCRIPTION =
  "Private, chauffeured tours of Morocco for travelers from the US, UK and Australia — the Sahara, the Atlas mountains and the old imperial cities, with one driver from start to finish. A written plan and a price within 24 hours.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Moroccan Mirage — Private Morocco Tours with Your Own Driver",
    template: "%s — Moroccan Mirage",
  },
  description: DESCRIPTION,
  keywords: [
    "morocco tours",
    "private morocco tour",
    "morocco tours from usa",
    "morocco tours from uk",
    "morocco tours from australia",
    "sahara desert tour",
    "marrakech tours",
    "morocco travel agency",
    "morocco vacation packages",
    "morocco itinerary",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Moroccan Mirage",
    url: SITE_URL,
    title: "Moroccan Mirage — Private Morocco Tours with Your Own Driver",
    description: DESCRIPTION,
    images: [
      {
        url: "/generated/hero-tours-hub.jpg",
        width: 1920,
        height: 1080,
        alt: "A desert caravan route at dusk in southern Morocco",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Moroccan Mirage — Private Morocco Tours with Your Own Driver",
    description: DESCRIPTION,
    images: ["/generated/hero-tours-hub.jpg"],
  },
  manifest: "/favicons/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicons/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicons/favicon.ico", sizes: "any" },
    ],
    apple: [{ url: "/favicons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#F1ECE2",
};

/**
 * Runs before first paint. Motion is opt-in at the root: only when the reader
 * has not asked for reduced motion does <html> get `mm-motion`, and only then
 * does any CSS hide an element in order to reveal it. Without JavaScript, or
 * under reduced motion, nothing is ever withheld — and if the reveal observer
 * has not started within four seconds (a slow hydrate), the flag is dropped so
 * the page simply shows.
 */
const MOTION_FLAG = `try{var h=document.documentElement;if(!matchMedia("(prefers-reduced-motion: reduce)").matches){h.classList.add("mm-motion");setTimeout(function(){if(!h.classList.contains("mm-live"))h.classList.remove("mm-motion")},4000)}}catch(e){}`;

const AGENCY_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  name: "Moroccan Mirage",
  url: SITE_URL,
  logo: `${SITE_URL}/moroccan mirage new logoo.png`,
  description: DESCRIPTION,
  foundingDate: "2018",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Marrakech",
    addressCountry: "MA",
  },
  areaServed: { "@type": "Country", name: "Morocco" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
      // The motion flag is added to this element before hydration, on purpose.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_FLAG }} />
        <link
          rel="preload"
          href="/fonts/archivo-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-full bg-night text-bone">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(AGENCY_JSON_LD) }}
        />
        <RevealScript />
        <Navbar />
        <div className="site">{children}</div>
        <Footer />
        <AskBar />
        <Horizon />
      </body>
    </html>
  );
}
