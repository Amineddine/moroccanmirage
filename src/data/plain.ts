/**
 * Plain English — the layer that makes this site readable to someone in
 * Denver, Leeds or Adelaide who has never been to Morocco.
 *
 * Two problems it solves:
 *
 *  1. Place names carry no meaning abroad. "Erg Chebbi" tells a Moroccan
 *     everything and a first-time visitor nothing, so every place gets a short
 *     plain description that travels with it — shown beside the name, never
 *     instead of it (the real names are what people search for, and what their
 *     driver will say).
 *
 *  2. Local words appear all through the itinerary copy — medina, kasbah, ksar,
 *     souk, riad. Each is explained once per page it appears on, automatically.
 *
 * Nothing here adds a claim about the trips. These are descriptions of public
 * geography and plain definitions of ordinary words.
 */

/** A short, concrete description of what a place actually is. */
export const PLAIN_NAME: Record<string, string> = {
  "erg-chebbi": "The Sahara sand dunes",
  todra: "A deep river canyon",
  dades: "Red-rock valley of old mud castles",
  ziz: "Palm-filled desert river valley",
  tichka: "The high mountain pass",
  "ait-ben-haddou": "Mud-brick fortress village (UNESCO)",
  ouarzazate: "Desert town and film-studio hub",
  skoura: "Palm oasis and the rose-growing valley",
  "azrou-cedars": "Cedar forest with wild monkeys",
  imlil: "Mountain village below North Africa's highest peak",
  marrakech: "The walled old city and its famous square",
  fes: "The world's oldest living walled old town",
  rabat: "The capital, on the Atlantic",
  volubilis: "Roman ruins and an imperial city",
  casablanca: "Biggest city and main international airport",
  essaouira: "Breezy Atlantic beach town inside sea walls",
  chefchaouen: "The blue-painted mountain town",
  tangier: "Port city looking across at Spain",
  ourika: "Green river valley, a day out from Marrakech",
  agafay: "Stony desert on Marrakech's doorstep",
  ouzoud: "Morocco's tallest waterfalls",
};

export const plainName = (id: string) => PLAIN_NAME[id] ?? "";

/**
 * Local words used in the itinerary copy, with plain meanings. Matched
 * case-insensitively against a page's text; whatever appears is explained at
 * the foot of that page and nowhere else.
 */
export const GLOSSARY: { term: string; match: RegExp; plain: string }[] = [
  { term: "Medina", match: /\bmedina\b/i, plain: "The old walled centre of a Moroccan city — narrow lanes, mostly no cars." },
  { term: "Kasbah", match: /\bkasbah\b/i, plain: "A fortified house or citadel built of packed earth, usually with towers at the corners." },
  { term: "Ksar", match: /\bksar\b/i, plain: "A fortified village: many families' homes inside one set of mud-brick walls." },
  { term: "Souk", match: /\bsouks?\b/i, plain: "A market, or the maze of market streets in an old town." },
  { term: "Riad", match: /\briads?\b/i, plain: "A traditional house built around an inner courtyard, often now a small hotel." },
  { term: "Erg", match: /\berg\b/i, plain: "A sea of sand — the classic Sahara dune field, as opposed to stony desert." },
  { term: "Hammada", match: /\bhammada\b/i, plain: "Flat, stony desert. Most of the Sahara looks like this rather than like dunes." },
  { term: "Amazigh (Berber)", match: /\bberber|amazigh\b/i, plain: "The indigenous people of North Africa, and their language — spoken across the mountains and the south." },
  { term: "Tizi", match: /\btizi\b/i, plain: "Amazigh for a mountain pass. Tizi n'Tichka is the pass the southern road crosses." },
  { term: "Palmery", match: /\bpalmer(y|ie|aie)\b/i, plain: "A palm grove — an irrigated oasis of date palms, often farmed underneath." },
  { term: "Hammam", match: /\bhammam\b/i, plain: "A steam bath, the Moroccan equivalent of a Turkish bath." },
  { term: "Tagine", match: /\btagines?\b/i, plain: "A stew slow-cooked in the cone-lidded clay pot of the same name." },
  { term: "Medersa", match: /\bmedersa|madrasa\b/i, plain: "A historic religious college, usually the most decorated building in an old town." },
  { term: "Bab", match: /\bbab\b/i, plain: "A city gate. Bab Bou Jeloud is Fes's best-known one." },
  { term: "Piste", match: /\bpiste\b/i, plain: "An unpaved track. A 4x4 road rather than a sealed highway." },
  { term: "Mechoui", match: /\bmechoui\b/i, plain: "Whole lamb slow-roasted in a pit oven." },
];

/** Every glossary word that appears in a page's text, in the order listed above. */
export function glossaryFor(...text: (string | undefined | readonly string[])[]) {
  const hay = text.flat().filter(Boolean).join(" · ");
  return GLOSSARY.filter((g) => g.match.test(hay));
}

/**
 * Units. The catalogue was written in kilometres and metres; most of the people
 * reading it think in miles and feet. Both are shown, imperial first, so nothing
 * is lost and nothing has to be looked up.
 */
export function imperial(text: string): string {
  return text
    .replace(/(\d[\d,]*)\s?km\b/gi, (_, n) => {
      const km = Number(String(n).replace(/,/g, ""));
      return `${Math.round(km * 0.621).toLocaleString("en-US")} miles (${n} km)`;
    })
    .replace(/(\d[\d,]*)\s?(metres|meters|m)\b(?!i)/gi, (whole, n, unit) => {
      const m = Number(String(n).replace(/,/g, ""));
      if (m < 50) return whole; // paces and room sizes stay as they are
      return `${Math.round((m * 3.281) / 5) * 5} ft (${n} ${unit === "m" ? "m" : "m"})`;
    });
}

/** Airport a departure city actually flies into. */
export const AIRPORTS: Record<string, { code: string; name: string }> = {
  marrakech: { code: "RAK", name: "Marrakech Menara" },
  casablanca: { code: "CMN", name: "Casablanca Mohammed V" },
  fes: { code: "FEZ", name: "Fès–Saïs" },
  tangier: { code: "TNG", name: "Tangier Ibn Battouta" },
  agadir: { code: "AGA", name: "Agadir Al Massira" },
  ouarzazate: { code: "OZZ", name: "Ouarzazate" },
  oujda: { code: "OUD", name: "Oujda Angads" },
};

export type MarketId = "us" | "uk" | "au";

/**
 * What a traveller from each of our three markets needs to know before they
 * book. Public, checkable facts only — and every one of them points at the
 * reader's own government for the version that is current on the day they read
 * it, because entry rules change and this page cannot.
 */
export const MARKETS: {
  id: MarketId;
  label: string;
  flag: string;
  demonym: string;
  facts: { k: string; v: string }[];
  advisory: { label: string; href: string };
}[] = [
  {
    id: "us",
    label: "United States",
    flag: "US",
    demonym: "US passport holders",
    facts: [
      { k: "Visa", v: "Not required for tourism up to 90 days. Passport valid for your whole stay." },
      { k: "Getting there", v: "Royal Air Maroc flies New York JFK and Washington Dulles non-stop to Casablanca — roughly 7–8 hours eastbound. One-stop routes run through Europe to all four of our start cities." },
      { k: "Time difference", v: "Morocco is 5 hours ahead of New York for most of the year (it keeps UTC+1, and steps back an hour during Ramadan)." },
      { k: "Money", v: "We quote in US dollars. On the ground the currency is the Moroccan dirham, which you get after you land — cards work in cities, cash for markets and tips." },
      { k: "Power", v: "220 volts, European two-pin sockets. Bring an adapter; most phone and laptop chargers handle the voltage." },
    ],
    advisory: { label: "US State Department advice for Morocco", href: "https://travel.state.gov/content/travel/en/international-travel/International-Travel-Country-Information-Pages/Morocco.html" },
  },
  {
    id: "uk",
    label: "United Kingdom",
    flag: "UK",
    demonym: "UK passport holders",
    facts: [
      { k: "Visa", v: "Not required for tourism up to 90 days. Passport valid for your whole stay." },
      { k: "Getting there", v: "Non-stop from London to Marrakech, Fes, Tangier and Casablanca in about 3.5 hours, and from several regional airports. It is a short-haul flight with a long-haul landscape at the other end." },
      { k: "Time difference", v: "Morocco keeps UTC+1, so it is usually the same time as the UK in summer and an hour ahead in winter." },
      { k: "Money", v: "We quote in US dollars. On the ground the currency is the Moroccan dirham, which you get after you land — cards work in cities, cash for markets and tips." },
      { k: "Power", v: "220 volts, European two-pin sockets — the same voltage as home, a different plug. Bring an adapter." },
    ],
    advisory: { label: "UK Foreign Office advice for Morocco", href: "https://www.gov.uk/foreign-travel-advice/morocco" },
  },
  {
    id: "au",
    label: "Australia",
    flag: "AU",
    demonym: "Australian passport holders",
    facts: [
      { k: "Visa", v: "Not required for tourism up to 90 days. Passport valid for your whole stay." },
      { k: "Getting there", v: "No non-stop service. One stop through Doha, Dubai, Abu Dhabi or Istanbul puts you in Casablanca in roughly 22–26 hours from the east coast." },
      { k: "Time difference", v: "Morocco keeps UTC+1 — about 9 hours behind eastern Australia, so plan a slow first day. Our routes start with one." },
      { k: "Money", v: "We quote in US dollars. On the ground the currency is the Moroccan dirham, which you get after you land — cards work in cities, cash for markets and tips." },
      { k: "Power", v: "220 volts, European two-pin sockets. Bring an adapter; Australian plugs do not fit." },
    ],
    advisory: { label: "Smartraveller advice for Morocco", href: "https://www.smartraveller.gov.au/destinations/africa/morocco" },
  },
];

/** The three steps between reading this and travelling. Taken from how booking actually works. */
export const STEPS: { n: string; h: string; p: string }[] = [
  {
    n: "01",
    h: "Tell us what you want",
    p: "Answer six questions, or just write to us. Dates, how long you have, where you fly in, and what you most want to see.",
  },
  {
    n: "02",
    h: "We send a written plan and a price",
    p: "Within 24 hours: a day-by-day route, what it includes, and a price for your group. No payment is taken on this website.",
  },
  {
    n: "03",
    h: "You travel with one driver",
    p: "A 30% deposit by bank transfer confirms it. The same private driver stays with you from the airport to your last day.",
  },
];
