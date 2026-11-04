/**
 * The place registry — the key the catalogue wall is built on.
 *
 * A tile is a PLACE, not a tour and not a day. Places cannot be derived from day
 * titles: the catalogue spells the same destination a dozen ways ("Merzouga",
 * "Merzouga Dunes", "Erg Chebbi", "Merzouga via Todra Gorge"), which yields 52
 * false places from 176 days. So the mapping is explicit — see PLACE_RULES below.
 *
 * Transit days key to where the day ENDS. "Fes to Merzouga" crosses Ifrane, Azrou
 * and the Ziz and ends in the dunes; it is an Erg Chebbi tile, and the waypoints
 * stay as highlight chips. Without that rule a 460 km day belongs to four tiles
 * and therefore to none.
 *
 * `placeholder: true` means the image is AI-generated and awaiting real photography.
 * The tile renders the flag and the coverage meter counts it as unreal. Swapping in
 * a real photograph is a one-line change here — never a rebuild.
 * See ASSETS.md (generation brief) and PHOTOGRAPHY-GAP.md (what is still missing).
 *
 * ⚠︎ VERIFY: blurbs are drafts written from the existing itinerary copy. Client to
 * approve wording before publishing.
 */

export type RegionId = "sahara" | "atlas" | "imperial" | "atlantic" | "north";

export const REGIONS: Record<RegionId, string> = {
  sahara: "Sahara & the gorges",
  atlas: "The Atlas",
  imperial: "Imperial cities",
  atlantic: "Atlantic coast",
  north: "The Rif & the north",
};

export type Place = {
  id: string;
  name: string;
  region: RegionId;
  /** Canonical copy for the catalogue tile — written once, not borrowed from a tour. */
  blurb: string;
  image: { src: string; alt: string };
  /** true = AI-generated, awaiting a real photograph. */
  placeholder: boolean;
  /** Single-day product rather than a stop on a multi-day route. */
  dayTrip?: boolean;
};

export const PLACES: Place[] = [
  /* ── Sahara & the gorges ───────────────────────────────────────── */
  {
    id: "erg-chebbi",
    name: "Erg Chebbi",
    region: "sahara",
    blurb:
      "The dunes rise 150 metres out of flat hammada and run to the Algerian border. You leave the road at Merzouga, cross the last stretch by camel, and sleep under canvas with nothing between you and the sky.",
    image: {
      src: "/erg-chebbi.png",
      alt: "Lantern-lit tents of a desert camp among the dunes of Erg Chebbi beneath the Milky Way",
    },
    placeholder: true,
  },
  {
    id: "todra",
    name: "Todra Gorge",
    region: "sahara",
    blurb:
      "Limestone walls three hundred metres high close to within ten paces of each other. A shallow river runs the canyon floor, and the light only reaches the bottom for an hour either side of noon.",
    image: {
      src: "/todra.png",
      alt: "The narrow floor of the Todra Gorge between sheer limestone walls, a lone walker for scale",
    },
    placeholder: true,
  },
  {
    id: "dades",
    name: "Dades Valley",
    region: "sahara",
    blurb:
      "Wind has eroded the rock above the valley into the fluted columns everyone calls the monkey fingers. Below them the floor is green with poplars and small irrigated plots, and red-earth kasbahs are built straight into the slope.",
    image: {
      src: "/dades.png",
      alt: "Eroded rock formations above the green floor of the Dades Valley with earthen kasbahs on the slope",
    },
    placeholder: true,
  },
  {
    id: "ziz",
    name: "Ziz Valley",
    region: "sahara",
    blurb:
      "An unbroken corridor of date palms follows the river between sheer red canyon walls — the old caravan road south, and still the only green thing for an hour in either direction.",
    image: {
      src: "/ziz.png",
      alt: "A dense corridor of date palms following the Ziz river between red canyon walls",
    },
    placeholder: true,
  },

  /* ── The Atlas ─────────────────────────────────────────────────── */
  {
    id: "tichka",
    name: "Tizi n'Tichka",
    region: "atlas",
    blurb:
      "The pass over the High Atlas at 2,260 metres, and the reason the south feels like another country. The road switchbacks for two hours through bare red ridgelines, and the weather changes at the top.",
    image: {
      src: "/tichka.png",
      alt: "The Tizi n'Tichka road switchbacking down a bare red mountainside in the High Atlas",
    },
    placeholder: true,
  },
  {
    id: "ait-ben-haddou",
    name: "Aït Ben Haddou",
    region: "atlas",
    blurb:
      "A fortified earthen village stacked against its hillside above the Ounila, continuously built and rebuilt in mud brick since the eleventh century. UNESCO-listed, and the backdrop to more films than anyone can list.",
    image: {
      src: "/AIT BEN HADDOU.jpg",
      alt: "The fortified ksar of Aït Ben Haddou stacked against its hillside above green fields",
    },
    placeholder: false,
  },
  {
    id: "ouarzazate",
    name: "Ouarzazate",
    region: "atlas",
    blurb:
      "The door of the desert, and the point where the mountain road gives way to the kasbah country. The Taourirt Kasbah still holds the centre of town in rammed earth and geometric relief.",
    image: {
      src: "/ouarzazate.png",
      alt: "The crenellated rammed-earth towers of the Taourirt Kasbah at Ouarzazate in late light",
    },
    placeholder: true,
  },
  {
    id: "skoura",
    name: "Skoura & the Valley of Roses",
    region: "atlas",
    blurb:
      "A palm oasis full of half-ruined kasbahs, the finest of them Amridil. North of it the valley floor is planted with damask roses, harvested by hand over three weeks in April and May.",
    image: {
      src: "/skoura.png",
      alt: "Kasbah Amridil rising from the Skoura palm oasis with damask roses along an irrigation channel",
    },
    placeholder: true,
  },
  {
    id: "azrou-cedars",
    name: "Azrou Cedar Forest",
    region: "atlas",
    blurb:
      "The Middle Atlas is nothing like the south — cool, green, and forested with cedars that have stood for centuries. Barbary macaques live in them, and the road to the desert runs straight through.",
    image: {
      src: "/azrou-cedars.png",
      alt: "Ancient Atlas cedars near Azrou with dappled light through the canopy",
    },
    placeholder: true,
  },
  {
    id: "imlil",
    name: "Imlil",
    region: "atlas",
    blurb:
      "A Berber village at 1,740 metres and the walking base for Toubkal, North Africa's highest peak. Walnut groves, terraced fields, and mule tracks that were the only road until recently.",
    image: {
      src: "/IMLIL.jpg",
      alt: "The village of Imlil built into a High Atlas hillside above walnut groves",
    },
    placeholder: false,
    dayTrip: true,
  },

  /* ── Imperial cities ───────────────────────────────────────────── */
  {
    id: "marrakech",
    name: "Marrakech",
    region: "imperial",
    blurb:
      "The red city, and the start of every southern road. The Koutoubia sets the skyline, the souks run for miles behind Jemaa el-Fnaa, and the High Atlas sits on the horizon with snow on it half the year.",
    image: {
      src: "/marrakech tour 2.jpg",
      alt: "The rooftops of Marrakech with the snow-capped High Atlas behind",
    },
    placeholder: false,
  },
  {
    id: "fes",
    name: "Fes",
    region: "imperial",
    blurb:
      "The oldest living medina in the world, and still a working one — nine thousand lanes, no cars, and the Chouara tanneries dyeing hides in stone vats exactly as they have since the eleventh century.",
    image: {
      src: "/fes tour 2.jpg",
      alt: "The stone dye vats of the Chouara tanneries in Fes seen from a terrace above",
    },
    placeholder: false,
  },
  {
    id: "rabat",
    name: "Rabat",
    region: "imperial",
    blurb:
      "The capital, and the quietest of the imperial cities. The Kasbah of the Udayas looks out over the river mouth in blue and white, and the Hassan Tower has stood unfinished since 1199.",
    image: {
      src: "/rabat.png",
      alt: "A blue-and-white lane in the Kasbah of the Udayas in Rabat",
    },
    placeholder: true,
  },
  {
    id: "volubilis",
    name: "Volubilis & Meknes",
    region: "imperial",
    blurb:
      "The best-preserved Roman city in Morocco, standing in an olive plain with its mosaics still in the floors. Imperial Meknes and the Bab Mansour gate are twenty minutes down the road.",
    image: {
      src: "/volubilis.png",
      alt: "The standing columns and triumphal arch of Roman Volubilis on an open plain",
    },
    placeholder: true,
  },

  /* ── Atlantic coast ────────────────────────────────────────────── */
  {
    id: "casablanca",
    name: "Casablanca",
    region: "atlantic",
    blurb:
      "The commercial capital, and where most journeys land. The Hassan II Mosque stands out over the Atlantic on a platform above the water — one of the few in Morocco non-Muslims may enter.",
    image: {
      src: "/casablanca tour 2.jpg",
      alt: "The Hassan II Mosque above the Atlantic on the Casablanca shoreline",
    },
    placeholder: false,
  },
  {
    id: "essaouira",
    name: "Essaouira",
    region: "atlantic",
    blurb:
      "A walled fishing port with the trade winds blowing through it, blue boats in the harbour, and ramparts running straight out over the rocks. The pace drops the moment you arrive.",
    image: {
      src: "/ESSAOUIRA.jpg",
      alt: "The sea ramparts of Essaouira above the Atlantic with the white medina behind",
    },
    placeholder: false,
  },

  /* ── The Rif & the north ───────────────────────────────────────── */
  {
    id: "chefchaouen",
    name: "Chefchaouen",
    region: "north",
    blurb:
      "The blue city, painted lane by lane up the side of the Rif. It photographs well at any hour, but the light an hour before sunset from the Spanish Mosque is what people remember.",
    image: {
      src: "/CHEFCHAOUEN.avif",
      alt: "The blue-washed town of Chefchaouen climbing the Rif mountainside at dusk",
    },
    placeholder: false,
  },
  {
    id: "tangier",
    name: "Tangier",
    region: "north",
    blurb:
      "Where the Mediterranean meets the Atlantic and Europe is visible across the strait. The kasbah looks down on both, and the city has been a crossing point for everyone for three thousand years.",
    image: {
      src: "/tangier tour 2.jpg",
      alt: "The kasbah of Tangier above the bay with the Strait of Gibraltar beyond",
    },
    placeholder: false,
  },

  /* ── Day trips ─────────────────────────────────────────────────── */
  {
    id: "ourika",
    name: "Ourika Valley",
    region: "atlas",
    blurb:
      "An hour from Marrakech the air cools and the river appears. Cafés put their tables in the water, and the path climbs to the Setti Fatma falls above the village.",
    image: {
      src: "/OURIKA.avif",
      alt: "Riverside cafés with cushions and carpets set beside the water in the Ourika Valley",
    },
    placeholder: false,
    dayTrip: true,
  },
  {
    id: "agafay",
    name: "Agafay",
    region: "atlas",
    blurb:
      "A stone desert half an hour from Marrakech — no dunes, but the same emptiness, with the High Atlas laid out along the horizon. Best at the end of the day.",
    image: {
      src: "/AGAFAY.jpeg",
      alt: "The rolling stone desert of Agafay with the High Atlas on the horizon at golden hour",
    },
    placeholder: false,
    dayTrip: true,
  },
  {
    id: "ouzoud",
    name: "Ouzoud Falls",
    region: "atlas",
    blurb:
      "The highest falls in North Africa, dropping 110 metres in three stages through a red gorge. Wild macaques in the olive trees on the walk down, and boats that take you under the spray.",
    image: {
      src: "/OUZOUD.jpg",
      alt: "The Ouzoud waterfalls dropping through a red gorge into a green pool",
    },
    placeholder: false,
    dayTrip: true,
  },
];

export const PLACES_BY_ID = Object.fromEntries(PLACES.map((p) => [p.id, p])) as Record<
  string,
  Place
>;

/**
 * Day title → place id. First match wins, mirroring itinerary-scenes.ts.
 * Ordered most-specific first; transit days resolve to where the day ENDS.
 */
export const PLACE_RULES: { match: RegExp; place: string }[] = [
  { match: /merzouga|erg chebbi|sahara sunrise|deep desert|dunes, nomads|desert day/i, place: "erg-chebbi" },
  { match: /todra|todgha/i, place: "todra" },
  { match: /dad[eè]s/i, place: "dades" },
  { match: /ziz|midelt/i, place: "ziz" },
  { match: /tichka/i, place: "tichka" },
  { match: /a[iï]t ?ben ?haddou/i, place: "ait-ben-haddou" },
  { match: /ouarzazate/i, place: "ouarzazate" },
  { match: /skoura|roses/i, place: "skoura" },
  { match: /ifrane|azrou|cedar/i, place: "azrou-cedars" },
  { match: /imlil|toubkal/i, place: "imlil" },
  { match: /volubilis|meknes/i, place: "volubilis" },
  { match: /chefchaouen|blue city|into the blue/i, place: "chefchaouen" },
  { match: /tangier|asilah|cap spartel/i, place: "tangier" },
  { match: /essaouira/i, place: "essaouira" },
  { match: /rabat|udayas/i, place: "rabat" },
  { match: /casablanca/i, place: "casablanca" },
  { match: /fes|fez/i, place: "fes" },
  { match: /marrakech/i, place: "marrakech" },
  { match: /ourika/i, place: "ourika" },
  { match: /agafay/i, place: "agafay" },
  { match: /ouzoud/i, place: "ouzoud" },
];

/**
 * The destination half of a day title. Days are written "X to Y", "Y via X" or
 * just "Y" — the place we want is always Y. Extracting it BEFORE matching is what
 * makes "Dades via Todra Gorge" a Dades tile rather than a Todra one; matching the
 * whole string would let whichever rule sits earlier in the list win by accident.
 */
function destination(title: string): string {
  let s = title.split(/\s+via\s+/i)[0];
  const to = s.match(/\bto\s+(?:the\s+)?(.+)$/i);
  if (to) s = to[1];
  return s.replace(/^(arrival in|return to|welcome to|departure from)\s+/i, "").trim();
}

/**
 * Resolve a day to its canonical place, or null if nothing matches.
 * Pass `route` for Grand Traverse days — their titles are editorial ("The Road of a
 * Thousand Kasbahs") and carry no place name, but the route field always does.
 */
export function placeForDay(title: string, route?: string): Place | null {
  for (const candidate of [destination(title), title, route ? destination(route) : "", route ?? ""]) {
    if (!candidate) continue;
    const rule = PLACE_RULES.find((r) => r.match.test(candidate));
    if (rule) return PLACES_BY_ID[rule.place] ?? null;
  }
  return null;
}

/**
 * Every place a day touches, destination and waypoints alike.
 *
 * Distinct from placeForDay on purpose. A day BELONGS to one tile — where it ends —
 * but an itinerary INCLUDES everything it passes through, and that is what a buyer
 * is asking when they read "in 11 itineraries". Todra, Tizi n'Tichka, Skoura and the
 * Azrou cedars are never a destination in this catalogue; they are only ever crossed.
 * Counting destinations alone would erase them from the wall entirely.
 */
export function placesInDay(
  title: string,
  route?: string,
  highlights?: readonly string[]
): Place[] {
  const haystack = [title, route ?? "", ...(highlights ?? [])].join(" · ");
  const seen = new Set<string>();
  for (const rule of PLACE_RULES) {
    if (rule.match.test(haystack)) seen.add(rule.place);
  }
  return [...seen].map((id) => PLACES_BY_ID[id]).filter(Boolean);
}
