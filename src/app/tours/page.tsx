import type { Metadata } from "next";
import PageHead from "@/components/fs/PageHead";
import TourFilter, { type FilterRow } from "@/components/fs/TourFilter";
import { PhotoBox } from "@/components/fs/Media";
import { JsonLd } from "@/components/fs/Blocks";
import { Btn, WhatsApp } from "@/components/fs/Btn";
import { CITY_IDS, CITY_META, TOURS } from "@/data/tours";
import { REGIONS, type RegionId } from "@/data/places";
import { SITE_URL } from "@/data/site";
import { allRoutes } from "@/lib/routes";
import { tripRow } from "@/lib/rows";
import { photo } from "@/lib/photos";

export const metadata: Metadata = {
  title: "All 23 private Morocco tours",
  description:
    "Every private, chauffeured Morocco tour we run, from 3 to 15 days. Filter by trip length, the airport you fly into, or the part of the country you want to see.",
  alternates: { canonical: "/tours" },
};

export default function ToursPage() {
  const routes = allRoutes();
  const rows: FilterRow[] = routes.map((r) => ({ ...tripRow(r), city: r.city, regions: r.regions }));
  const hero = photo("/AIT BEN HADDOU.jpg")!;
  const abh = routes.filter((r) => r.stops.includes("ait-ben-haddou")).length;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Moroccan Mirage private tours",
          numberOfItems: routes.length,
          itemListElement: routes.map((r, i) => ({ "@type": "ListItem", position: i + 1, name: r.title, url: `${SITE_URL}${r.href}` })),
        }}
      />
      <PageHead
        crumbs={[{ name: "Tours", href: "/tours" }]}
        label="All our private Morocco tours"
        title={`${routes.length} ways across Morocco.`}
        lead={`${TOURS.length + 1} private routes, 3 to 15 days, each driven start to finish by the same person. Filter by how long you have, where you fly in, or what you most want to see.`}
        media={<PhotoBox p={hero} ratio="wide" priority sizes="(min-width: 960px) 56vw, 92vw" caption={`Aït Ben Haddou, on ${abh} of our routes`} />}
      >
        <div className="row">
          <Btn href="/customize" kind="cobalt">
            Draw my own route
          </Btn>
          <WhatsApp text="Hello, I'm comparing your Morocco tours and have a question." />
        </div>
      </PageHead>
      <section className="field field--tight" aria-label="The trips" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <TourFilter
            rows={rows}
            cities={CITY_IDS.map((c) => ({ id: c, label: CITY_META[c].name }))}
            regions={(Object.keys(REGIONS) as RegionId[]).map((r) => ({ id: r, label: REGIONS[r].replace(/^The /, "") }))}
          />
        </div>
      </section>
    </>
  );
}
