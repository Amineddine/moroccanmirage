import type { Metadata } from "next";
import PageHead from "@/components/fs/PageHead";
import { PhotoBox } from "@/components/fs/Media";
import { Card, JsonLd } from "@/components/fs/Blocks";
import { Btn, WhatsApp } from "@/components/fs/Btn";
import { EXCURSIONS } from "@/data/excursions";
import { SITE_URL } from "@/data/site";
import { photo } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Private day trips in Morocco",
  description:
    "Seven private day trips: the High Atlas, the stony desert, the waterfalls, the blue town and more, each one chauffeured and back by evening.",
  alternates: { canonical: "/excursions" },
};

export default function ExcursionsPage() {
  const hero = photo("/IMLIL.jpg")!;
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Day trips",
          numberOfItems: EXCURSIONS.length,
          itemListElement: EXCURSIONS.map((e, i) => ({ "@type": "ListItem", position: i + 1, name: e.title, url: `${SITE_URL}/excursions/${e.id}` })),
        }}
      />
      <PageHead
        crumbs={[{ name: "Day trips", href: "/excursions" }]}
        label="Private day trips"
        title="Out and back in a day."
        lead={`${EXCURSIONS.length} single days out, private and chauffeured, each one back by evening. Good on their own, and good for the days either side of a longer trip.`}
        media={<PhotoBox p={hero} priority sizes="(min-width: 960px) 56vw, 92vw" />}
      >
        <div className="row">
          <Btn href="/contact" arrow>
            Get my price
          </Btn>
          <WhatsApp text="Hello, I'd like to book a private day trip." />
        </div>
      </PageHead>
      <section className="field field--tight" aria-label="Day trips" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <ul className="cards">
            {EXCURSIONS.map((e) => (
              <li key={e.id}>
                <Card href={`/excursions/${e.id}`} photo={photo(e.image)} kicker={e.duration} title={e.title} note={e.blurb} meta="Priced for your group" as="h2" />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
