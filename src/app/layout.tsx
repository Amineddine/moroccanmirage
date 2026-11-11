import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./pages.css";
import { display, text } from "./fonts";
import { SITE_URL, BRAND } from "@/data/site";
import Nav from "@/components/lime/Nav";
import { Footer } from "@/components/lime/Chrome";
import { BookBar, Transitions } from "@/components/lime/Motion";
import { JsonLd } from "@/components/lime/Ui";
import { MOTION_SCRIPT } from "@/lib/motion-script";

const DESCRIPTION =
  "Private, chauffeured tours of Morocco for travelers from the US, UK and Australia, with one driver from start to finish. A written plan and a price within 24 hours.";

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
    "morocco itinerary",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: BRAND.name,
    url: SITE_URL,
    title: "Moroccan Mirage — Private Morocco Tours with Your Own Driver",
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "Moroccan Mirage — Private Morocco Tours with Your Own Driver",
    description: DESCRIPTION,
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
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
};

export const viewport: Viewport = {
  themeColor: "#ECEAE4",
};

/** The one site-wide statement of who the business is. Pages add their own types. */
const AGENCY = {
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  "@id": `${SITE_URL}/#agency`,
  name: BRAND.name,
  url: SITE_URL,
  logo: `${SITE_URL}/favicons/android-chrome-512x512.png`,
  description: DESCRIPTION,
  foundingDate: "2018",
  founder: { "@type": "Person", name: "Omar Elberkaoui" },
  telephone: BRAND.phone,
  email: BRAND.email,
  address: { "@type": "PostalAddress", addressLocality: "Marrakech", addressCountry: "MA" },
  areaServed: { "@type": "Country", name: "Morocco" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_SCRIPT }} />
      </head>
      <body>
        <JsonLd data={AGENCY} />
        <Nav />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
        <BookBar />
        <Transitions />
      </body>
    </html>
  );
}
