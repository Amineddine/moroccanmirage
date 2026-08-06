import Link from "next/link";
import Tile from "@/components/wall/Tile";
import { Wall } from "@/components/wall/Wall";
import { homepagePlaces, REGIONS } from "@/lib/catalogue";

/** A 404 is still a page of the site, so it gets the wall — four real ways onward. */
export default function NotFound() {
  const places = homepagePlaces().slice(0, 4);

  return (
    <main className="mx-auto max-w-[1220px] px-6 pt-32 pb-24 lg:px-12 md:pt-40 md:pb-32">
      <p className="tile__eyebrow !text-[10.5px] !tracking-[0.30em]">
        <span aria-hidden className="tile__star">
          ✦
        </span>
        404
      </p>
      <h1 className="font-display mt-5 max-w-[16ch] text-[clamp(2.2rem,5.4vw,3.8rem)] leading-[1.03] font-light text-bone">
        That road doesn&rsquo;t go anywhere
      </h1>
      <p className="mt-7 max-w-[52ch] text-[16px] leading-[1.8] text-muted">
        The page you asked for isn&rsquo;t here. These four are, and they are where most journeys
        start.
      </p>

      <div className="mt-12">
        <Wall>
          {places.map((p, i) => (
            <Tile
              key={p.id}
              alt={i % 4 === 1 || i % 4 === 2}
              eyebrow={REGIONS[p.region]}
              title={p.name}
              href={`/places/${p.id}`}
              image={p.image}
              placeholder={p.placeholder}
              blurb={p.blurb}
              footLeft={`In ${p.trips} itineraries`}
            />
          ))}
        </Wall>
      </div>

      <p className="mono-note mt-8 !normal-case !tracking-[0.06em] text-faint">
        Or go to{" "}
        <Link href="/" className="text-gold underline underline-offset-4">
          the homepage
        </Link>
        ,{" "}
        <Link href="/tours" className="text-gold underline underline-offset-4">
          every itinerary
        </Link>{" "}
        or{" "}
        <Link href="/contact" className="text-gold underline underline-offset-4">
          talk to us
        </Link>
        .
      </p>
    </main>
  );
}
