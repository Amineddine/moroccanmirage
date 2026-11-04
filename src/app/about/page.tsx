import type { Metadata } from "next";
import PageHead from "@/components/fs/PageHead";
import Sign from "@/components/fs/Sign";
import { PhotoBox } from "@/components/fs/Media";
import { Board, Promises, Steps } from "@/components/fs/Blocks";
import { Btn, Go, WhatsApp } from "@/components/fs/Btn";
import { BRAND } from "@/data/site";
import { TOURS } from "@/data/tours";
import { PLACES } from "@/data/places";
import { GRAND_TRAVERSE } from "@/data/grand-traverse";
import { photo } from "@/lib/photos";

export const metadata: Metadata = {
  title: "About Moroccan Mirage",
  description:
    "Founded in Marrakech in 2018 by Omar Elberkaoui: private, chauffeured trips across Morocco with one driver from start to finish, and how booking and payment work.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  const hero = photo("/marrakech tour 2.jpg")!;
  const camp = photo("/photos/img-7362.jpg")!;
  return (
    <>
      <PageHead
        crumbs={[{ name: "About", href: "/about" }]}
        label={`${BRAND.city} · since 2018`}
        title="Who you travel with."
        lead="Omar Elberkaoui founded Moroccan Mirage in Marrakech in 2018 to run private trips the length of the country, with the same driver from the airport to your last day."
        media={<PhotoBox p={hero} priority sizes="(min-width: 960px) 56vw, 92vw" caption="Marrakech, where we are based" />}
      >
        <Board
          items={[
            { k: "Founded", v: "2018, in Marrakech, by Omar Elberkaoui" },
            { k: "What we run", v: `${TOURS.length + 1} private routes and ${PLACES.length} places, plus day trips` },
            { k: "Talk to us", v: <a href={BRAND.phoneHref}>{BRAND.phone}</a> },
          ]}
        />
        <div className="row">
          <WhatsApp text="Hello Omar, I'm planning a trip to Morocco." />
          <Btn href="/contact">Get my price</Btn>
        </div>
      </PageHead>

      <section className="field field--saffron" aria-labelledby="how-h">
        <div className="wrap split">
          <div className="stack">
            <Sign id="how-h" size="l" text="One driver, the whole way." />
            <p className="lead">
              It costs more than handing you between city agents, and it is the thing guests notice most: someone who knows where you have already been, what you liked, and how you want the day paced.
            </p>
          </div>
          <Board
            items={[
              { k: "Vehicles", v: "Private and air-conditioned: saloon, 4×4 or minivan, by group size" },
              { k: "Guides", v: "Licensed local guides in Fes and Marrakech" },
              { k: "Group", v: "Your party only, from two people up" },
              { k: "Airport", v: "Met inside arrivals, and taken back on your last day" },
            ]}
          />
        </div>
      </section>

      <section className="field" aria-labelledby="true-h">
        <div className="wrap split split--rev">
          <div className="stack">
            <Sign id="true-h" size="l" text="True of every trip." />
            <Promises />
          </div>
          <PhotoBox p={camp} ratio="tall" sizes="(min-width: 960px) 40vw, 92vw" />
        </div>
      </section>

      <section className="field field--carbon on-dark" aria-labelledby="booking">
        <div className="wrap">
          <div className="shead">
            <div className="shead__row">
              <Sign id="booking" size="l" text="How booking works." />
              <Go href="/terms">Booking terms</Go>
            </div>
            <p className="lead">{GRAND_TRAVERSE.quotation.payment}</p>
          </div>
          <Steps />
          <p className="body" style={{ marginTop: "var(--sp-5)" }}>
            Every trip except The Grand Traverse is priced for your group, because the cost depends on your dates, how many of you there are and where you sleep. The Grand Traverse runs to set dates at a published US$
            {GRAND_TRAVERSE.priceFrom.toLocaleString("en-US")} per person.
          </p>
        </div>
      </section>

      <section className="field field--cobalt on-dark" aria-labelledby="start-h">
        <div className="wrap stack">
          <Sign id="start-h" size="xl" text="Three ways in." />
          <div className="row">
            <Btn href="/places" kind="white">
              Start from a place
            </Btn>
            <Btn href="/tours" kind="saffron" arrow>
              See all {TOURS.length + 1} trips
            </Btn>
            <Btn href="/customize" kind="white">
              Plan my own
            </Btn>
          </div>
        </div>
      </section>
    </>
  );
}
