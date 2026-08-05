# PHOTOGRAPHY-GAP.md — what the library covers and what it doesn't

> ## He has photography for the four cities he sells from, and nothing from the southern route — which is the multi-day product he is actually selling.
>
> Marrakech, Fes, Casablanca and Tangier are covered several times over: 26 of the 37 images in
> the library serve those four cities. The Dades, Todra, Erg Chebbi, Tizi n'Tichka, Ouarzazate,
> Skoura and the Ziz have **nothing**. Every multi-day itinerary in the catalogue runs down that
> route, and it is the only part of the product with no photograph of it.

Generation prompts for the interim imagery live in [ASSETS.md](ASSETS.md). This document is the
argument and the request list.

---

## 1. What exists

| | Count |
|---|---|
| Itineraries (22 city tours + Grand Traverse) | 23 |
| Individual days across all itineraries | 176 |
| Distinct photographs backing them | 36 |
| Of those, AI-generated | **36 (100%)** |
| Average reuse per photograph | ~4.9 days |
| Separate library in the `/public` root | 37 |

The day and hero photography is entirely generated and lives in `/public/generated/`. The 37
root-level images are **a mix of genuine client photography and generations**; provenance is
being sorted per image by the client and is not inferred here.

**Many days are not one place.** The most-used day in the catalogue (14 of 23 itineraries) is
*Fes to Merzouga* — a 460 km transit running Ifrane → Azrou cedar forest → Ziz Valley → camel
trek into Erg Chebbi. One day, four places. Photography is commissioned against the place a day
**ends**, not the places it passes through.

## 2. What the root library actually contains

Every one of the 37 root images was opened and placed by what it depicts, not by its filename.

| Place | Images | Notes |
|---|---|---|
| Marrakech | 8 | Koutoubia ×3, Jemaa el-Fnaa at dusk, Menara pavilion, palmeraie camels, ramparts, rooftops against a snow-capped Atlas |
| Fes | 7 | Chouara tanneries from above, Al Quaraouiyine courtyard, Bab Bou Jeloud, Marinid-tomb panorama, Royal Palace doors |
| Casablanca | 6 | Hassan II ×4, port at night, Place Mohammed V Art Deco |
| Tangier | 5 | Kasbah over the bay, corniche, old-town walls, skyline from the sea |
| Chefchaouen · Essaouira · Aït Ben Haddou · Imlil · Ourika · Agafay · Ouzoud | 1 each | |
| Service cards | 4 | Generic marketing imagery, no place value |

Some of it is very good and maps straight onto existing itinerary copy — the tanneries shot
against the "Chouara tanneries" highlight, Al Quaraouiyine's courtyard, Bab Bou Jeloud,
Place Mohammed V against Casablanca's "Art Deco centre".

## 3. Tier 1 coverage — 6 of 16

Tier 1 is every place appearing in **4 or more** of the 23 itineraries. These are the tiles that
carry the homepage.

| Covered by the library | Uncovered — generated placeholders in use |
|---|---|
| Fes · Aït Ben Haddou · Casablanca · Chefchaouen · Marrakech · Tangier | Middle Atlas cedars · Dades · Desert camp at night · Todra Gorge · Rabat · Tizi n'Tichka · Ziz / Midelt · Ouarzazate · Skoura & Valley of Roses · Volubilis |

Note the redundancy alongside the gap: 26 of 37 images serve four cities while ten Tier 1 places
have none.

## 4. Tier 2 — catalogue completion

Erg Chebbi at sunrise · camel trek · Merzouga 4×4 / Khamlia · Rissani souk · Draa Valley at Agdz ·
Meknes (Bab Mansour) · El Jadida / Oualidia.

Imlil, Ourika, Agafay and Ouzoud are covered — they are the four day-trip products.

## 5. Tier 3 — trust imagery

There is currently no named human anywhere on the site, which is the biggest conversion hole
in the rebuild.

| Shot | Why |
|---|---|
| **The founder** — real portrait, natural light | Nobody is asking for a deposit under their own name |
| **The team / drivers** | "Expert drivers" is asserted and unillustrated |
| **The fleet** — the actual vehicles, on location | The site names specific vehicles it never shows |
| **A guest moment** — consent obtained | Replaces the three fabricated testimonials |
| **Riad interior** — a property actually used | Accommodation is invisible |
| **The desert camp by day** — tent interior, bed, bathroom | It is the most-booked night in the catalogue |

## 6. Also needed, and not photography

| Item | Why |
|---|---|
| Named accommodation per night, all 22 city tours | Only the Grand Traverse names properties — this is what separates a premium trip from a cheap one |
| Per-tour inclusions and exclusions | One global list currently promises camel trekking on tours that never reach a dune |
| Company registration / licence number, street address | Required before asking for an international bank transfer |
| Real reviews (Google or TripAdvisor place ID) | To replace 3 fabricated testimonials and 22 invented review counts |

**Pricing is deliberately not on this list.** Per the client, only the Grand Traverse carries a
published price ($4,800) and it stays a separate signature product. The 22 city tours remain
quote-on-inquiry. See [WALL-SPEC.md](WALL-SPEC.md) for what the tile shows instead.

## 7. Licensing — client to confirm, per image

- Written permission from the photographer for any image not shot by the client.
- Written permission from any recognisable person, especially guests and Berber hosts.
- No images sourced from Google, TripAdvisor, hotel sites or Instagram.
- Record the source for each file; we store it alongside the asset.

Several root images read as professional stock rather than trip photography. That is a licensing
question, answered by the client, not something to be inferred from filenames or appearance.
