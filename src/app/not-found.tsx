import Sign from "@/components/fs/Sign";
import Airports from "@/components/fs/Airports";
import { Btn, Go, WhatsApp } from "@/components/fs/Btn";

/**
 * A 404 is still a sign on the road: "no through road", Morocco's clock, the
 * four airports every trip starts from, and all three ways to book.
 *
 * No `metadata` export here: Next treats one on not-found.tsx as a Pages-router
 * signal and the build dies looking for /_document. The tab title stays the
 * site default as a result (and Next marks the response noindex itself).
 */
export default function NotFound() {
  return (
    <>
      <section className="lost" aria-labelledby="lost-h">
        <div className="wrap lost__in">
          <p className="label">Error 404 · Page not found</p>
          <div className="lost__post">
            <svg className="lost__pict" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
              <rect width="100" height="100" fill="var(--cobalt)" />
              <rect x="40" y="34" width="20" height="56" fill="var(--white)" />
              <rect x="20" y="14" width="60" height="20" fill="var(--saffron)" />
            </svg>
            <h1 id="lost-h" className="lost__sign">
              <span className="sign sign--xl" data-shade="No through road.">
                No through road.
              </span>
            </h1>
          </div>
          <p className="lead">
            The page you asked for isn&rsquo;t here, but every road below is open. In Marrakech it is{" "}
            <span className="num" data-live="clock" suppressHydrationWarning>
              —
            </span>
            , and on WhatsApp a person replies.
          </p>
          <div className="row">
            <Btn href="/customize" kind="cobalt" arrow>
              Plan my trip
            </Btn>
            <Btn href="/contact">Get my price</Btn>
            <WhatsApp text="Hello, I followed a link to your site that didn't work. I'm planning a trip to Morocco." />
          </div>
          <Go href="/">Back to the homepage</Go>
        </div>
      </section>

      <section className="field field--tight" aria-labelledby="land-h" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="shead">
            <Sign id="land-h" size="l" text="Start from where you land." />
          </div>
          <Airports list={false} />
        </div>
      </section>
    </>
  );
}
