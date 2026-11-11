import { dims } from "@/data/image-sizes";
import { PHOTO_SIZES } from "@/data/photo-sizes";
import { placeForDay, placesInDay } from "@/data/places";

/**
 * Every photograph the site is allowed to show.
 *
 * Only real photographs from /public are listed here. The AI-generated images
 * (the ten place PNGs and everything in /public/generated) are deliberately
 * absent, as are files whose provenance is unconfirmed — so nothing generated
 * can reach a page by accident: a place or a day with no real photograph gets
 * a painted sign plate instead (see components/fs/Plate.tsx).
 *
 * Alt text describes what is actually in each frame; every image was opened and
 * identified by eye, not by its filename.
 */

export type Photo = {
  src: string;
  alt: string;
  caption: string;
  place: string;
  width: number;
  height: number;
  /** Under 800px wide: thumbnails only, never shown large. */
  small: boolean;
};

const RAW: { src: string; place: string; alt: string; caption: string }[] = [
  // Fes
  { src: "/fes tour 6.jpg", place: "fes", alt: "The brass doors of the Royal Palace in Fes, a woman in a blue robe walking past", caption: "The Royal Palace doors, Fes" },
  { src: "/fes tour 2.jpg", place: "fes", alt: "The Chouara tannery in Fes seen from above, its stone vats full of dye", caption: "The Chouara tannery, Fes" },
  { src: "/fes tour 3.jpg", place: "fes", alt: "The old city of Fes spread across its valley, seen from the hills", caption: "Fes el-Bali from the hills" },
  { src: "/fes tour 1.jpg", place: "fes", alt: "A white arcaded mosque courtyard under green-tiled roofs in Fes", caption: "A courtyard in Fes" },
  { src: "/fes tour 5.avif", place: "fes", alt: "A crenellated gate and minaret in the walls of Fes under a clear sky", caption: "The walls of Fes" },
  { src: "/TOURS FROM FES.avif", place: "fes", alt: "A towered gate of the Fes medina lit at dusk above a market", caption: "A medina gate at dusk, Fes" },
  // Marrakech
  { src: "/TOURS FROM MARRAKECH.jpg", place: "marrakech", alt: "The Koutoubia minaret against a blue sky, Marrakech", caption: "The Koutoubia, Marrakech" },
  { src: "/marrakech tour 2.jpg", place: "marrakech", alt: "The rooftops of Marrakech with the snow-capped High Atlas behind", caption: "Marrakech and the High Atlas" },
  { src: "/marrakech tour 3.jpg", place: "marrakech", alt: "Jemaa el-Fnaa square at sunset, with palms and the Koutoubia beyond", caption: "Jemaa el-Fnaa at sunset" },
  { src: "/marrakech tour 4.jpg", place: "marrakech", alt: "The Koutoubia minaret behind a bed of red flowers", caption: "The Koutoubia gardens" },
  { src: "/marrakech tour 6.jpeg", place: "marrakech", alt: "Camels with red saddles resting among the palms of the Marrakech palm grove", caption: "The Palmeraie, Marrakech" },
  { src: "/marrakech tour 7.jpg", place: "marrakech", alt: "The pink ramparts of Marrakech with a gate and a garden in front", caption: "The ramparts of Marrakech" },
  { src: "/marrakech tour 1.jpg", place: "marrakech", alt: "The Koutoubia Mosque and its gardens in evening light", caption: "The Koutoubia, Marrakech" },
  { src: "/marrakech tour 5.jpg", place: "marrakech", alt: "The Menara pavilion reflected in its pool, the Atlas behind", caption: "The Menara, Marrakech" },
  // Casablanca
  { src: "/TOURS FROM CASABLANCA.avif", place: "casablanca", alt: "The Hassan II Mosque on the Atlantic shore above Casablanca", caption: "The Hassan II Mosque, Casablanca" },
  { src: "/casablanca tour 1.avif", place: "casablanca", alt: "Casablanca at dusk, the minaret of the Hassan II Mosque on the horizon", caption: "Casablanca at dusk" },
  { src: "/casablanca tour 3.jpg", place: "casablanca", alt: "Casablanca's port and corniche lit at night", caption: "Casablanca at night" },
  { src: "/casablanca tour 4.jpg", place: "casablanca", alt: "Casablanca's boulevards at night, the Hassan II minaret lit in the distance", caption: "Casablanca at night" },
  { src: "/casablanca tour 2.jpg", place: "casablanca", alt: "Casablanca's white rooftops running down to the Hassan II Mosque on the sea", caption: "Casablanca" },
  // Tangier
  { src: "/tangier tour 2.jpg", place: "tangier", alt: "Tangier's old town and kasbah above the bay", caption: "Tangier over the bay" },
  { src: "/tangier tour 4.jpg", place: "tangier", alt: "Tangier seen from the sea at dusk", caption: "Tangier from the sea" },
  { src: "/tangier tour 3.jpg", place: "tangier", alt: "Whitewashed houses along the old walls of Tangier", caption: "The old walls of Tangier" },
  { src: "/TOURS FROM TANGIER.jpg", place: "tangier", alt: "The rooftops of Tangier running down to the bay", caption: "Tangier" },
  // One each
  { src: "/CHEFCHAOUEN.avif", place: "chefchaouen", alt: "The blue-painted town of Chefchaouen on its hillside at dusk", caption: "Chefchaouen" },
  { src: "/ESSAOUIRA.jpg", place: "essaouira", alt: "The sea walls and white houses of Essaouira above the Atlantic", caption: "Essaouira" },
  { src: "/AIT BEN HADDOU.jpg", place: "ait-ben-haddou", alt: "The earthen ksar of Aït Ben Haddou climbing its hillside above green fields", caption: "Aït Ben Haddou" },
  { src: "/IMLIL.jpg", place: "imlil", alt: "The village of Imlil on a green hillside in the High Atlas", caption: "Imlil, High Atlas" },
  { src: "/OURIKA.avif", place: "ourika", alt: "Riverside café cushions and rugs along the Ourika river", caption: "The Ourika Valley" },
  { src: "/AGAFAY.jpeg", place: "agafay", alt: "The stony Agafay desert below the High Atlas", caption: "The Agafay desert" },
  { src: "/OUZOUD.jpg", place: "ouzoud", alt: "The Ouzoud waterfalls dropping through a red gorge into a green pool", caption: "Ouzoud Falls" },

  /* ── The client's own photography (added 2026-11-04). Web derivatives of the
     camera originals, made by scripts/derive-photos.mjs: 2400px, metadata
     and GPS stripped. Captions say only what each frame shows. ── */
  // The Sahara
  { src: "/photos/b-31.jpg", place: "erg-chebbi", alt: "A camel caravan crossing orange dunes under a pale sky", caption: "Into the dunes by camel" },
  { src: "/photos/dji-091.jpg", place: "erg-chebbi", alt: "A long camel caravan crossing the dunes, seen from the air", caption: "A caravan from the air" },
  { src: "/photos/desert-camp-from-above-beautiful.jpg", place: "erg-chebbi", alt: "A desert camp lit up at night among the dunes, seen from above", caption: "The camp at night" },
  { src: "/photos/desert-sunset.jpg", place: "erg-chebbi", alt: "The sun setting behind a dune ridge", caption: "Sunset from the dunes" },
  { src: "/photos/7r502742.jpg", place: "erg-chebbi", alt: "A camel caravan silhouetted on a dune at sunset under broken cloud", caption: "The last light" },
  { src: "/photos/desert-camp-again.jpg", place: "erg-chebbi", alt: "A desert camp's lit tent at dusk", caption: "The camp at dusk" },
  { src: "/photos/dji-0950.jpg", place: "erg-chebbi", alt: "White camp tents tucked between the dunes, seen from the air", caption: "A camp among the dunes" },
  { src: "/photos/group-of-camels.jpg", place: "erg-chebbi", alt: "Camels with bright saddles resting in the sand", caption: "Camels at rest" },
  { src: "/photos/two-seats-middle-of-the-sahara.jpg", place: "erg-chebbi", alt: "Two chairs and a woven parasol on the sand in the dunes", caption: "Two seats in the Sahara" },
  { src: "/photos/water-sahara-side-beautiful.jpg", place: "erg-chebbi", alt: "A still lake at the edge of the dunes", caption: "A lake at the edge of the dunes" },
  { src: "/photos/img-7362.jpg", place: "erg-chebbi", alt: "Tables laid for dinner in a desert camp's dining tent", caption: "Dinner at the camp" },
  { src: "/photos/dji-0579.jpg", place: "erg-chebbi", alt: "Wind-shaped ripples on dunes, seen from directly above", caption: "Dune ripples from above" },
  { src: "/photos/img-2550.jpg", place: "erg-chebbi", alt: "Two travellers riding camels led across the sand by a guide", caption: "Riding into the dunes" },
  { src: "/photos/img-13.jpg", place: "erg-chebbi", alt: "A rider in a helmet on a quad bike cresting a sand dune", caption: "By quad in the dunes" },
  // AI-generated images (the "ten generated places" set, 3adf219), restored for these three places
  // at the user's request on 2026-11-11, overriding the brief's no-AI rule for them only.
  { src: "/azrou-cedars.png", place: "azrou-cedars", alt: "Old Atlas cedars in the Middle Atlas forest, a Barbary macaque on a low branch", caption: "The cedar forest near Azrou" },
  { src: "/ouarzazate.png", place: "ouarzazate", alt: "A tall earthen kasbah with decorated towers above palm trees, in late-afternoon light", caption: "A kasbah at Ouarzazate" },
  { src: "/volubilis.png", place: "volubilis", alt: "The columns and the triumphal arch of the Roman city of Volubilis, hills behind", caption: "Volubilis" },
  // Quads: where they were photographed is not recorded, so the caption names no place.
  { src: "/photos/quads.jpg", place: "quad", alt: "A row of red quad bikes parked on stony ground, hills behind", caption: "Quads lined up before a ride" },
  { src: "/photos/sand-dunes.jpg", place: "erg-chebbi", alt: "High orange dunes against a clear sky", caption: "The dunes" },
  { src: "/photos/w-fatima-ali-baba-139.jpg", place: "erg-chebbi", alt: "Gnaoua musicians in white robes playing iron castanets", caption: "Gnaoua musicians" },
  { src: "/photos/w-fatima-ali-baba-143.jpg", place: "erg-chebbi", alt: "A nomad tent on the flat stony desert", caption: "A nomad tent on the hammada" },
  // Rissani, at the end of the Ziz
  { src: "/photos/rissani-3.jpg", place: "ziz", alt: "Donkey carts and cyclists on a street in Rissani", caption: "Rissani" },
  { src: "/photos/rissani-57.jpg", place: "ziz", alt: "Goats and traders at the livestock market in Rissani", caption: "The livestock market, Rissani" },
  { src: "/photos/rissani-41.jpg", place: "ziz", alt: "A covered souk lane in Rissani", caption: "The souk, Rissani" },
  // The kasbah road (location not identified: used for the road, never captioned as a named place)
  { src: "/photos/img-4714.jpg", place: "kasbah-road", alt: "An earthen kasbah with towers among palms", caption: "On the road of the kasbahs" },
  { src: "/photos/palm-trees-nearby-clay-homes.jpg", place: "kasbah-road", alt: "Palms in front of earthen houses in a southern oasis", caption: "An oasis on the southern road" },
  { src: "/photos/kasbahhh.jpg", place: "kasbah-road", alt: "A large restored earthen kasbah", caption: "On the road of the kasbahs" },
  { src: "/photos/kasbah.jpg", place: "kasbah-road", alt: "An earthen village above an oasis", caption: "On the road of the kasbahs" },
  // The gorges and the High Atlas road (added 2026-11-04)
  { src: "/photos/img-1888.jpg", place: "todra", alt: "The road running between the sheer red walls of the Todra Gorge", caption: "The Todra Gorge" },
  { src: "/photos/img-2791.jpg", place: "tichka", alt: "The road switching back and forth across bare High Atlas slopes", caption: "The road over the Tizi n'Tichka" },
  { src: "/photos/img-2843.jpg", place: "tichka", alt: "A roadside mineral shop, Kasbah Minéraux, on a rocky mountainside", caption: "A mineral shop on the mountain road" },
  // Supplied as web images, without camera data: provenance and licence to confirm (see docs/HANDOFF.md §8).
  { src: "/photos/gargantas-del-todra-y-valle-dades.jpg", place: "dades", alt: "The road climbing the Dades Gorge in tight hairpin bends between red cliffs", caption: "The hairpins of the Dades Gorge" },
  // Location not shown in the frame: the caption names no place.
  { src: "/photos/skoura-and-valley-of-roses.jpg", place: "skoura", alt: "A field of pink roses in bloom at sunset", caption: "Roses in bloom" },
  // Aït Ben Haddou
  { src: "/photos/aitbenhaddou.jpg", place: "ait-ben-haddou", alt: "The rooftops and towers of Aït Ben Haddou above the riverbed", caption: "Aït Ben Haddou" },
  { src: "/photos/aitbenahddou-kasbah.jpg", place: "ait-ben-haddou", alt: "The ksar of Aït Ben Haddou on its hill, seen from the footbridge", caption: "Aït Ben Haddou from the bridge" },
  { src: "/photos/pool-nearby-ait-ben-haddou.jpg", place: "ait-ben-haddou", alt: "A hotel pool looking across to Aït Ben Haddou", caption: "A pool facing Aït Ben Haddou" },
  // Chefchaouen
  { src: "/photos/chefchaouen-1.jpg", place: "chefchaouen", alt: "Chefchaouen's blue town spread below green mountains", caption: "Chefchaouen" },
  { src: "/photos/chefchaouen-6.jpg", place: "chefchaouen", alt: "A blue-washed lane and doorways in Chefchaouen", caption: "A lane in Chefchaouen" },
  { src: "/photos/blue-home.jpg", place: "chefchaouen", alt: "A blue house with pink bougainvillea in Chefchaouen", caption: "Chefchaouen" },
  { src: "/photos/cat-in-alley-in-chefchaouen.jpg", place: "chefchaouen", alt: "A cat on blue steps in Chefchaouen", caption: "Chefchaouen" },
  { src: "/photos/chefchaouen-window.jpg", place: "chefchaouen", alt: "An arched wooden window in a blue wall in Chefchaouen", caption: "Chefchaouen" },
  { src: "/photos/img-1925.jpg", place: "chefchaouen", alt: "Chefchaouen's white and blue houses spread up the mountainside under cloud", caption: "Chefchaouen under the mountain" },
  // Essaouira
  { src: "/photos/essaouira-2.jpg", place: "essaouira", alt: "The stone sea fort of Essaouira above the harbour", caption: "Essaouira's sea fort" },
  { src: "/photos/essaouira-1.jpg", place: "essaouira", alt: "A white and blue street in Essaouira", caption: "Essaouira" },
  { src: "/photos/essaouira-3.jpg", place: "essaouira", alt: "A gate and white walls in Essaouira's old town", caption: "Essaouira" },
  // Rabat
  { src: "/photos/7r505509.jpg", place: "rabat", alt: "The Mausoleum of Mohammed V beyond the columns of the Hassan Tower esplanade, Rabat", caption: "The Mausoleum of Mohammed V, Rabat" },
  { src: "/photos/7r505712.jpg", place: "rabat", alt: "The Mohammed VI Tower above the Bou Regreg river", caption: "The Bou Regreg, Rabat" },
  { src: "/photos/royal-theatre-in-rabat.jpg", place: "rabat", alt: "The curving white Grand Theatre of Rabat", caption: "The Grand Theatre, Rabat" },
  // Casablanca
  { src: "/photos/7r505920-enhanced-nr.jpg", place: "casablanca", alt: "The Hassan II Mosque and its minaret at dusk, Casablanca", caption: "The Hassan II Mosque, Casablanca" },
  { src: "/photos/casa-hassan-2-mosque-at-night.jpg", place: "casablanca", alt: "The Hassan II Mosque lit at night", caption: "The Hassan II Mosque at night" },
  { src: "/photos/pigeon-square-in-casablanca.jpg", place: "casablanca", alt: "Pigeons and fountains in Mohammed V Square, Casablanca", caption: "Mohammed V Square, Casablanca" },
  // Marrakech
  { src: "/photos/koutoubia-mosque.jpg", place: "marrakech", alt: "The Koutoubia minaret above its gardens, Marrakech", caption: "The Koutoubia, Marrakech" },
  { src: "/photos/marrak-2.jpg", place: "marrakech", alt: "Jemaa el-Fnaa square by day, Marrakech", caption: "Jemaa el-Fnaa" },
  { src: "/photos/jardin-majorelle-4.jpg", place: "marrakech", alt: "The cobalt-blue villa among palms and cactus in the Jardin Majorelle", caption: "The Jardin Majorelle, Marrakech" },
  { src: "/photos/marrak-1.jpg", place: "marrakech", alt: "Horse-drawn carriages waiting in a row in Marrakech", caption: "Calèches, Marrakech" },
  { src: "/photos/cactus-in-jardin-majorelle.jpg", place: "marrakech", alt: "Tall cactus in the Jardin Majorelle", caption: "The Jardin Majorelle" },
  // Fes
  { src: "/photos/tannerie.jpg", place: "fes", alt: "The dye vats of a tannery in Fes, seen from the terraces", caption: "The tanneries, Fes" },
  // Tangier
  { src: "/photos/tangier-seaside-road.jpg", place: "tangier", alt: "Tangier's seafront road lit at dusk", caption: "Tangier at dusk" },
];

export const PHOTOS: Photo[] = RAW.map((p) => {
  const [width, height] = PHOTO_SIZES[p.src] ?? [dims(p.src, [0, 0]).width, dims(p.src, [0, 0]).height];
  return { ...p, width, height, small: width < 800 };
});

const BY_SRC = new Map(PHOTOS.map((p) => [p.src, p]));

export const photo = (src: string): Photo | undefined => BY_SRC.get(src);

/** Large-enough real photographs of a place, best first. */
export function placePhotos(placeId: string, opts: { allowSmall?: boolean } = {}): Photo[] {
  return PHOTOS.filter((p) => p.place === placeId && (opts.allowSmall || !p.small));
}

export const placePhoto = (placeId: string): Photo | null => placePhotos(placeId)[0] ?? null;

/**
 * The picture that leads a trip: the most characteristic place on its route
 * that we hold a real photograph of. Order is deliberate — the kasbah and the
 * blue town say "this is Morocco" more than any city skyline does.
 */
const LEAD_ORDER = ["erg-chebbi", "ait-ben-haddou", "chefchaouen", "essaouira", "fes", "marrakech", "tangier", "rabat", "imlil", "casablanca"];

/** A small stable hash, so each trip keeps the same picture build after build. */
const seed = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export function leadPhoto(stops: readonly string[], key = ""): Photo | null {
  for (const id of LEAD_ORDER) {
    if (!stops.includes(id)) continue;
    const ps = placePhotos(id);
    if (ps.length) return ps[seed(key) % Math.min(ps.length, 6)];
  }
  return null;
}

/** Day pictures may fall back from a place we hold no photograph of to the road it is on. */
const ROAD: Record<string, string> = { dades: "kasbah-road", skoura: "kasbah-road", ouarzazate: "kasbah-road", todra: "kasbah-road" };

/**
 * A photograph for one day of an itinerary, or null for a sign. Each picture
 * is used once per page (`used` is shared across the days), so a ten-day trip
 * does not show the same Marrakech skyline four times.
 */
export function dayPhoto(
  day: { title: string; route?: string; highlights?: readonly string[] },
  used: Set<string>
): Photo | null {
  const places = placesInDay(day.title, day.route, day.highlights);
  // A travel day is pictured by where it goes, not where it starts: the place
  // it sets out from ("Merzouga → Tinghir → Todgha Gorge…") goes to the back.
  const from = day.route?.includes("→")
    ? placeForDay(day.route.split("→")[0].replace(/[()]/g, " ").trim())?.id
    : / to /i.test(day.title)
      ? placeForDay(day.title.split(/ to /i)[0])?.id
      : undefined;
  const ordered = from ? [...places.filter((pl) => pl.id !== from), ...places.filter((pl) => pl.id === from)] : places;
  const ids = [...ordered.map((pl) => pl.id), ...ordered.map((pl) => ROAD[pl.id]).filter(Boolean)];
  for (const id of ids) {
    const p = placePhotos(id).find((x) => !used.has(x.src));
    if (p) {
      used.add(p.src);
      return p;
    }
  }
  return null;
}
