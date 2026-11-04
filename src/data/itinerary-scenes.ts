import type { ItineraryDay } from "./tours";

/**
 * Itinerary scenes — the shared enrichment layer that brings every city-tour
 * day up to the Grand Traverse presentation: a drive figure and highlight
 * chips. (Day photographs come from lib/photos.ts, real ones only.)
 *
 * The 22 tours reuse the same legs over and over (Fes → Merzouga, Dades →
 * Marrakech via Aït Ben Haddou…), so days are matched by title against an
 * ordered rule list — first match wins — instead of hand-annotating all
 * ~164 day entries. A day can still override any field in tours.ts; its own
 * values always beat the matched scene.
 *
 * ⚠︎ VERIFY all drive distances/times before publishing — they are
 * good-faith route approximations ("approx." throughout), not measured
 * figures. City tours show km; the Grand Traverse alone uses miles
 * (per client, for the US market).
 */

export type DayScene = {
  drive?: string;
  highlights?: string[];
};

type Rule = { match: RegExp; scene: DayScene };

const RULES: Rule[] = [
  /* ── Sahara returns & sunrise legs (most specific first) ── */
  {
    match: /sahara sunrise.*(agdz|draa)/i,
    scene: {
      drive: "approx. 560 km / ~9h with stops",
      highlights: ["Sahara sunrise", "Draa Valley palmery", "Agdz kasbah road", "Tizi n'Tichka"],
    },
  },
  {
    match: /sahara sunrise.*marrakech/i,
    scene: {
      drive: "approx. 560 km / ~9h with stops",
      highlights: ["Dune-crest sunrise", "Draa-Tafilalet road", "Ouarzazate", "Tizi n'Tichka"],
    },
  },
  {
    match: /sahara sunrise.*fes/i,
    scene: {
      drive: "approx. 460 km / ~7.5h with stops",
      highlights: ["Dune-crest sunrise", "Ziz Valley", "Midelt", "Middle Atlas"],
    },
  },
  {
    match: /sahara sunrise.*midelt|merzouga to midelt/i,
    scene: {
      drive: "approx. 265 km / ~4h with stops",
      highlights: ["Sunrise over the erg", "Rissani souk", "Ziz gorges", "Midelt"],
    },
  },
  {
    match: /merzouga to marrakech/i,
    scene: {
      drive: "approx. 560 km / ~9h with stops",
      highlights: ["One last sunrise", "Alnif fossil country", "Ouarzazate", "The Atlas pass"],
    },
  },
  {
    match: /midelt to fes/i,
    scene: {
      drive: "approx. 210 km / ~3.5h",
      highlights: ["Cedar forests", "Barbary macaques", "Ifrane", "Arrival in Fes"],
    },
  },

  /* ── the Kasbah Road ── */
  {
    match: /marrakech to dades/i,
    scene: {
      drive: "approx. 320 km / ~6.5h with stops",
      highlights: ["Tizi n'Tichka (2,260 m)", "Aït Ben Haddou", "Valley of Roses", "Dades Gorge"],
    },
  },
  {
    match: /dades to merzouga|todra gorge to (the )?(erg chebbi|merzouga)/i,
    scene: {
      drive: "approx. 260 km / ~4.5h with stops",
      highlights: ["Todra Gorge", "Tinghir palmery", "Camel trek at dusk", "Desert camp"],
    },
  },
  {
    match: /merzouga to dades/i,
    scene: {
      drive: "approx. 260 km / ~4.5h with stops",
      highlights: ["Sahara sunrise", "Todra Gorge", "Dades rock formations"],
    },
  },
  {
    match: /deep desert|dunes, nomads|desert day/i,
    scene: {
      drive: "4×4 circuit around the erg",
      highlights: ["Khamlia Gnawa village", "Nomad families", "Fossil plateaus", "Sandboarding", "Second Sahara night"],
    },
  },
  {
    match: /marrakech to (ouarzazate|ait ben haddou)/i,
    scene: {
      drive: "approx. 200 km / ~4.5h with stops",
      highlights: ["Tizi n'Tichka", "Aït Ben Haddou", "Ouarzazate"],
    },
  },
  {
    match: /(skoura|roses).*dades|ouarzazate to dades/i,
    scene: {
      drive: "approx. 130 km / ~2.5h with stops",
      highlights: ["Skoura oasis", "Kasbah Amridil", "Valley of Roses", "Dades Gorge"],
    },
  },
  {
    match: /dades to ouarzazate/i,
    scene: {
      drive: "approx. 130 km / ~2.5h with stops",
      highlights: ["Valley of Roses", "Skoura palmery", "Taourirt Kasbah"],
    },
  },
  {
    match: /ouarzazate to marrakech/i,
    scene: {
      drive: "approx. 200 km / ~4.5h with stops",
      highlights: ["Aït Ben Haddou", "Tizi n'Tichka", "Arrival in Marrakech"],
    },
  },
  {
    match: /dades to marrakech/i,
    scene: {
      drive: "approx. 330 km / ~6.5h with stops",
      highlights: ["Valley of Roses", "Aït Ben Haddou", "Tizi n'Tichka"],
    },
  },

  /* ── Fes ↔ the desert & the Middle Atlas ── */
  {
    match: /merzouga to fes/i,
    scene: {
      drive: "approx. 460 km / ~7.5h with stops",
      highlights: ["Ziz Valley", "Midelt", "Azrou cedars", "Ifrane"],
    },
  },
  {
    match: /fes to merzouga/i,
    scene: {
      drive: "approx. 460 km / ~7.5h with stops",
      highlights: ["Ifrane", "Azrou cedar forest", "Ziz Valley", "Camel trek into Erg Chebbi"],
    },
  },
  {
    match: /fes to marrakech/i,
    scene: {
      drive: "approx. 480 km / ~7h",
      highlights: ["Ifrane", "Azrou cedars", "Beni Mellal plains"],
    },
  },
  {
    match: /fes exploration|fes — the ancient capital/i,
    scene: {
      drive: "on foot within the medina",
      highlights: ["Al Quaraouiyine", "Chouara tanneries", "Bou Inania Madrasa", "Artisan souks"],
    },
  },
  {
    match: /arrival in fes/i,
    scene: {
      drive: "airport welcome & transfer",
      highlights: ["Riad check-in", "Bab Boujloud", "First medina stroll"],
    },
  },

  /* ── the blue north ── */
  {
    match: /fes to chefchaouen/i,
    scene: {
      drive: "approx. 200 km / ~4h",
      highlights: ["Rif foothills", "The blue medina", "Spanish Mosque sunset"],
    },
  },
  {
    match: /chefchaouen to fes.*meknes|casablanca to fes/i,
    scene: {
      drive: "approx. 250 km / ~4.5h with stops",
      highlights: ["Volubilis (UNESCO)", "Imperial Meknes", "Arrival in Fes"],
    },
  },
  {
    match: /chefchaouen to fes.*volubilis/i,
    scene: {
      drive: "approx. 200 km / ~4h with stops",
      highlights: ["Volubilis (UNESCO)", "Meknes", "Arrival in Fes"],
    },
  },
  {
    match: /chefchaouen to fes/i,
    scene: {
      drive: "approx. 200 km / ~4h",
      highlights: ["Blue-city morning", "Rif foothills", "Arrival in Fes"],
    },
  },
  {
    match: /chefchaouen — a day in blue/i,
    scene: {
      drive: "on foot — a full day in the blue medina",
      highlights: ["The Kasbah", "Ras El Maa spring", "Plaza Uta el-Hammam", "Spanish Mosque viewpoint"],
    },
  },
  {
    match: /tangier to chefchaouen/i,
    scene: {
      drive: "approx. 115 km / ~2.5h",
      highlights: ["Rif mountain road", "Blue medina evening"],
    },
  },
  {
    match: /arrival in tangier/i,
    scene: {
      drive: "port / airport welcome & transfer",
      highlights: ["The kasbah", "Strait of Gibraltar", "Medina lanes"],
    },
  },
  {
    match: /tangier — caps & caves/i,
    scene: {
      drive: "approx. 30 km coastal circuit",
      highlights: ["Cap Spartel", "Caves of Hercules", "Legation quarter"],
    },
  },
  {
    match: /return to tangier/i,
    scene: {
      drive: "approx. 45 km / ~1h",
      highlights: ["Asilah ramparts", "Coastal road", "Closing the loop"],
    },
  },

  /* ── the Atlantic capitals ── */
  {
    match: /chefchaouen to casablanca/i,
    scene: {
      drive: "approx. 330 km / ~5h with stops",
      highlights: ["Hassan Tower", "Kasbah of the Udayas", "Atlantic corniche"],
    },
  },
  {
    match: /chefchaouen to rabat/i,
    scene: {
      drive: "approx. 250 km / ~4.5h",
      highlights: ["Rif descent", "Hassan Tower", "Kasbah of the Udayas"],
    },
  },
  {
    match: /rabat to chefchaouen/i,
    scene: {
      drive: "approx. 250 km / ~4.5h",
      highlights: ["Rif climb", "Golden hour in the blue medina"],
    },
  },
  {
    match: /casablanca to rabat — onward north/i,
    scene: {
      drive: "approx. 300 km / ~4.5h with stops",
      highlights: ["Hassan Tower", "The Udayas", "Asilah's ramparts"],
    },
  },
  {
    match: /casablanca to rabat/i,
    scene: {
      drive: "approx. 90 km / ~1.5h",
      highlights: ["Hassan II Mosque", "Hassan Tower", "Chellah necropolis"],
    },
  },
  {
    match: /casablanca to chefchaouen/i,
    scene: {
      drive: "approx. 330 km / ~5.5h with stops",
      highlights: ["Rabat's monuments", "Rif climb", "Blue-city evening"],
    },
  },
  {
    match: /arrival in casablanca/i,
    scene: {
      drive: "airport welcome & transfer",
      highlights: ["Hassan II Mosque", "The Corniche", "Art Deco centre"],
    },
  },
  {
    match: /rabat to marrakech/i,
    scene: {
      drive: "approx. 330 km / ~4.5h",
      highlights: ["Hassan II Mosque", "Atlantic plains", "Arrival in the red city"],
    },
  },
  {
    match: /marrakech to casablanca/i,
    scene: {
      drive: "approx. 240 km / ~3h",
      highlights: ["The northern road", "Hassan II Mosque", "The Corniche"],
    },
  },

  /* ── the windswept coast ── */
  {
    match: /marrakech to essaouira/i,
    scene: {
      drive: "approx. 190 km / ~3h",
      highlights: ["Argan groves", "Skala ramparts", "Fishing harbour"],
    },
  },
  {
    match: /essaouira — the windy city/i,
    scene: {
      drive: "on foot within the medina",
      highlights: ["Skala cannons", "The blue boats", "Thuya-wood ateliers", "The endless beach"],
    },
  },
  {
    match: /essaouira to casablanca/i,
    scene: {
      drive: "approx. 350 km / ~5h with stops",
      highlights: ["Oualidia lagoons", "El Jadida's citadel", "Arrival in Casablanca"],
    },
  },
  {
    match: /essaouira to marrakech/i,
    scene: {
      drive: "approx. 190 km / ~3h",
      highlights: ["Seaside morning", "Argan country", "Farewell Marrakech"],
    },
  },

  /* ── Marrakech city days ── */
  {
    match: /arrival in marrakech/i,
    scene: {
      drive: "airport welcome & transfer",
      highlights: ["Riad check-in", "Jemaa el-Fnaa at night"],
    },
  },
  {
    match: /marrakech sightseeing/i,
    scene: {
      drive: "on foot — city touring",
      highlights: ["Bahia Palace", "Saadian Tombs", "Koutoubia", "The souks"],
    },
  },
  {
    match: /marrakech — farewell/i,
    scene: {
      drive: "morning touring, then departure transfer",
      highlights: ["Guided morning", "The souks", "Departure transfer"],
    },
  },
];

/** Merge a day with its matched scene — the day's own fields always win. */
export function enrichDay(day: ItineraryDay): ItineraryDay {
  const rule = RULES.find((r) => r.match.test(day.title));
  if (!rule) return day;
  return { ...rule.scene, ...day };
}
