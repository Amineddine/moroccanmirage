import Link from "next/link";
import { Pair, Plane, Eyebrow, PlaneTitle, Blurb } from "@/components/plane/Plane";
import { homepagePlaces, REGIONS } from "@/lib/catalogue";

/** A 404 is still a page of the site, so it gets a plane and two real ways onward. */
export default function NotFound() {
  const places = homepagePlaces().slice(0, 2);

  return (
    <main>
      <Plane>
        <Eyebrow>404</Eyebrow>
        <PlaneTitle as="h1">That road doesn&rsquo;t go anywhere</PlaneTitle>
        <Blurb>
          The page you asked for isn&rsquo;t here. These two are, and they are where most journeys
          start.
        </Blurb>
        <p className="rise" style={{ display: "flex", flexWrap: "wrap", gap: "14px" }}>
          <Link href="/" className="plane__cta">
            Homepage
          </Link>
          <Link href="/tours" className="plane__cta">
            Every itinerary
          </Link>
          <Link href="/contact" className="plane__cta">
            Talk to us
          </Link>
        </p>
      </Plane>

      {places.map((p, i) => (
        <Pair
          key={p.id}
          alt={i % 2 === 1}
          eyebrow={REGIONS[p.region]}
          title={p.name}
          href={`/places/${p.id}`}
          blurb={p.blurb}
          ledger={[{ label: "Reached by", value: `${p.trips} itineraries` }]}
          image={p.image}
          caption={`${p.name}, Morocco`}
          placeholder={p.placeholder}
          action={`See the ${p.trips} itineraries`}
        />
      ))}
    </main>
  );
}
