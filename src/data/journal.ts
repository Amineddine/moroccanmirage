/**
 * The journal — a content type the site will want again, so it is a section
 * rather than a one-off page.
 *
 * Editorial rule for this section: where a claim is contested or thinly sourced,
 * it is marked, not smoothed over. The first entry exists because several other
 * Moroccan operators published the same article weeks earlier and blurred the
 * line between confirmed and rumoured — precision is the only differentiator.
 */

export type Block =
  | { kind: "para"; text: string }
  | { kind: "heading"; text: string }
  | { kind: "confirmed"; title: string; rows: { label: string; value: string }[] }
  | { kind: "reported"; title: string; note: string; rows: { label: string; value: string }[] }
  | { kind: "trips"; title: string; note: string; ids: string[] }
  | { kind: "figure"; src: string; alt: string; caption: string; credit?: string; width: number; height: number };

export type JournalEntry = {
  slug: string;
  title: string;
  standfirst: string;
  published: string;      // ISO
  publishedLabel: string;
  readingMinutes: number;
  hero: { src: string; alt: string };
  tags: string[];
  places: string[];       // ids in places.ts
  blocks: Block[];
};

export const JOURNAL: JournalEntry[] = [
  {
    slug: "the-odyssey-in-morocco",
    title: "Where Nolan filmed The Odyssey in Morocco",
    standfirst:
      "Aït Ben Haddou played Troy and Essaouira's coast carried the Trojan Horse. Here is what is confirmed, what is only reported, and which of our routes already reach both.",
    published: "2026-08-07",
    publishedLabel: "7 August 2026",
    readingMinutes: 6,
    hero: {
      src: "/the-odyssey-trailer photo.jpg",
      alt: "Still from the trailer for Christopher Nolan's The Odyssey",
    },
    tags: ["Film locations", "Aït Ben Haddou", "Essaouira"],
    places: ["ait-ben-haddou", "essaouira", "ouarzazate"],
    blocks: [
      {
        kind: "figure",
        src: "/the-odyssey-trailer photo.jpg",
        alt: "Still from the trailer for Christopher Nolan's The Odyssey",
        caption: "The Odyssey (2026)",
        credit: "Universal Pictures",
        width: 1200,
        height: 625,
      },
      {
        kind: "para",
        text:
          "Christopher Nolan's The Odyssey reached cinemas on 17 July 2026, shot on the new IMAX 70mm camera system across six countries in a 91-day production. Two of its largest sequences were made in Morocco, in places we drive to every month.",
      },
      {
        kind: "para",
        text:
          "A number of Moroccan operators published this same article within days of the release. Most of them list every town anyone has mentioned online as though the production had confirmed it. We have separated what is actually established from what is only reported, because if you are choosing a route on the strength of an article, the difference matters.",
      },

      { kind: "heading", text: "What is confirmed" },
      {
        kind: "confirmed",
        title: "Established across independent reporting",
        rows: [
          { label: "Aït Ben Haddou", value: "The ksar stood in for the city of Troy" },
          {
            label: "Essaouira",
            value: "The Atlantic beach and sea walls carried the Trojan Horse sequence and Odysseus's departure",
          },
          { label: "Format", value: "Shot on the new IMAX 70mm camera system" },
          { label: "Production", value: "Six countries, 91 shooting days" },
          { label: "Released", value: "17 July 2026" },
        ],
      },
      {
        kind: "para",
        text:
          "At the ksar the production added roughly sixty temporary structures, including a pillared Temple of Athena and a set of city gates, covering about two and a half acres. None of it survives. Everything built for the film was removed after the shoot, which is worth saying plainly: what you visit is Aït Ben Haddou itself, not a standing set. That has been the draw for a thousand years and it did not need a film to become one.",
      },
      {
        kind: "figure",
        src: "/the odyssey in aitbenhaddou.png",
        alt: "The ksar of Aït Ben Haddou standing in as the ancient city of Troy",
        caption: "Aït Ben Haddou — the ksar that played Troy",
        width: 1654,
        height: 951,
      },

      { kind: "heading", text: "What is only reported" },
      {
        kind: "reported",
        title: "Named in secondary coverage, not by the production",
        note:
          "Interesting enough to record, not established enough to plan a trip around. We will update this section if the production confirms any of it.",
        rows: [
          {
            label: "Tahannaout, Al Haouz",
            value: "A market town about twenty miles south of Marrakech, described as carrying additional city scenes",
          },
          {
            label: "Dune Blanche, near Dakhla",
            value: "Reported as the isle of Ogygia, where Odysseus meets Calypso",
          },
          { label: "Marrakech", value: "Mentioned repeatedly, without specifics" },
          { label: "Ouarzazate", value: "Mentioned as a production base rather than a location" },
        ],
      },
      {
        kind: "para",
        text:
          "Dakhla sits roughly twelve hundred kilometres south of Essaouira, on the Atlantic edge of Western Sahara. It is a flight, not a drive, and it does not join any overland route in our catalogue. If you want to see it we will arrange it as a separate leg with its own flights either side — tell us and we will build it in.",
      },

      { kind: "heading", text: "Which of our routes already go there" },
      {
        kind: "para",
        text:
          "Twenty of our twenty-three itineraries reach Aït Ben Haddou. Only four reach Essaouira. Exactly three reach both, which is the answer most people are actually looking for.",
      },
      {
        kind: "trips",
        title: "The three that reach both locations",
        note: "Aït Ben Haddou and Essaouira, on one route.",
        ids: ["casablanca-15-days", "casablanca-12-days", "tangier-14-days"],
      },
      {
        kind: "para",
        text:
          "Worth being straight about one thing: our signature trip, the Grand Traverse, reaches Essaouira but not Aït Ben Haddou. It is the best twelve days we run and it is not the route for this. If both locations are the reason you are travelling, take one of the three above, or let us build the short version around them.",
      },
      {
        kind: "figure",
        src: "/the odyssey in essaouira.png",
        alt: "The Atlantic sand and sea walls at Essaouira, where the Trojan Horse sequence was filmed",
        caption: "Essaouira — the coast that carried the Trojan Horse",
        width: 1672,
        height: 941,
      },
      {
        kind: "para",
        text:
          "Aït Ben Haddou is a two-and-a-half hour drive from Ouarzazate airport and about four hours from Marrakech over the Tizi n'Tichka pass. Essaouira is three hours west of Marrakech on the coast road. The two are a full day apart, which is why so few routes carry both — and why the ones that do tend to be the longer ones.",
      },
    ],
  },
];

export const JOURNAL_BY_SLUG = Object.fromEntries(JOURNAL.map((e) => [e.slug, e])) as Record<
  string,
  JournalEntry
>;

/**
 * ⚠︎ PROPOSAL — not published, not linked, not in the sitemap.
 *
 * A dedicated Odyssey route, drafted for the client rather than for visitors. The
 * catalogue gap is real: only three of twenty-three itineraries reach both film
 * locations, and all three are twelve days or longer. There is nothing short.
 *
 * Distances and drive times below are the same good-faith approximations used
 * elsewhere in the catalogue and are not measured door-to-door. Price is
 * deliberately absent — only the Grand Traverse carries one.
 */
export const ODYSSEY_ROUTE_PROPOSAL = {
  status: "proposal — client approval required before publishing",
  workingTitle: "5 Days on the Odyssey Trail from Marrakech",
  days: 5,
  nights: 4,
  start: "RAK",
  end: "RAK",
  rationale:
    "Both confirmed film locations in one short route. Nothing in the catalogue under twelve days reaches Aït Ben Haddou and Essaouira together.",
  itinerary: [
    {
      day: 1,
      title: "Marrakech to Aït Ben Haddou over the Tizi n'Tichka",
      drive: "approx. 190 km / ~4h — ⚠︎ VERIFY",
      note: "Arrive with time for the ksar at last light, when it reads as a walled city rather than a monument.",
    },
    {
      day: 2,
      title: "Aït Ben Haddou and the Ounila valley",
      drive: "minimal — on foot and short transfers",
      note: "The ksar in the morning, the Ounila valley road after. No sets remain; this is the place itself.",
    },
    {
      day: 3,
      title: "Ouarzazate to Marrakech",
      drive: "approx. 200 km / ~4h — ⚠︎ VERIFY",
      note: "Taourirt Kasbah and the studios on the way out, then back over the pass.",
    },
    {
      day: 4,
      title: "Marrakech to Essaouira",
      drive: "approx. 190 km / ~3h — ⚠︎ VERIFY",
      note: "Argan country on the coast road; arrive for the light on the ramparts.",
    },
    {
      day: 5,
      title: "Essaouira, and back to Marrakech",
      drive: "approx. 190 km / ~3h — ⚠︎ VERIFY",
      note: "The beach and sea walls in the morning — the Trojan Horse ground — then the return.",
    },
  ],
  openQuestions: [
    "Accommodation at Aït Ben Haddou and Essaouira — nothing is named anywhere in the catalogue yet.",
    "Whether to offer a 4-day version that drops the second night at the ksar.",
    "Price, and whether this is quoted like every other route or given a fixed departure.",
    "Whether Dakhla is offered as a bolt-on leg with its own flights, and at what cost.",
  ],
} as const;
