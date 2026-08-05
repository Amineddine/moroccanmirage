# ASSETS.md — real photography required

**Status:** every photograph on the site today is AI-generated. All 36 distinct images backing
the 176-day catalogue live in `/public/generated/`. Direction B is a craft-precision concept;
it cannot ship on synthetic imagery. These are placeholders and are marked as placeholders in
the UI until replaced.

**Audience for this document:** the client. He has operated since 2018 — these photographs
almost certainly already exist on his phone, his drivers' phones, and in past guests' shared albums.

---

## 1. What we have and what it's doing

| | Count |
|---|---|
| Itineraries (22 city tours + Grand Traverse) | 23 |
| Individual days across all itineraries | 176 |
| Distinct photographs backing them | **36** |
| Of those, AI-generated | **36 (100%)** |
| Average reuse per photograph | ~4.9 days |

**One qualification.** The 100% figure covers *day and hero photography*, which all resolves to
`/public/generated/`. A separate pool of ~40 images sits in the `/public` root — `IMLIL.jpg`,
`TOURS FROM MARRAKECH.jpg`, `marrakech tour 1.jpg` — used as tour and excursion card thumbnails.
Their naming (capitals, spaces, inconsistent extensions) suggests they were *supplied* rather than
generated. **Provenance to confirm with the client.** If they are genuine, several may already
cover Tier 1 places and the list below shortens — worth checking before commissioning anything.

Two consequences worth naming before we commission anything:

1. **The photo pool is not aligned to places.** Some locations have three or four images
   (Chefchaouen has four), while unrelated locations share one. Replacing files one-for-one
   would inherit that mess. We should define the canonical place list first — this document —
   and commission against it.

2. **Many days are not one place.** The most-used day in the catalogue (14 of 23 itineraries)
   is *Fes to Merzouga* — a 460 km transit running Ifrane → Azrou cedar forest → Ziz Valley →
   camel trek into Erg Chebbi. One day, four places. Photography must be commissioned against
   the place a day **ends**, not the places it passes through, or we will need four images per
   transit day and still not have a tile to put them in.

   *(An earlier draft of this file claimed this day was mis-illustrated with a Sahara photograph.
   That was wrong — the day genuinely ends with a camel trek into the dunes, so the image is
   correct. The error was mine: my audit script printed only the first two of four highlights.
   No content fix is needed.)*

---

## 2. Delivery spec — read this first

**Shoot or select wider than the final crop.** Every image is cropped to at least two ratios.
Send the original frame; we crop.

| Requirement | Value |
|---|---|
| Original ratio | 3:2 or 4:3 landscape (we crop 1:1, 2:1 and 16:9 from it) |
| Minimum long edge | 2400 px |
| Format from client | JPEG or HEIC straight from camera/phone — **do not** resize, filter or crop |
| Colour | Unedited. No Instagram filters, no HDR presets, no watermark, no date stamp |
| Orientation | Landscape. Portrait frames cannot make the 2:1 wide tile |
| Safe area | Keep the subject inside the central square — a 1:1 crop takes the middle third out of a 3:2 frame |

**Wire budget (what we ship, after processing — not what the client sends):**

| Slot | Served size | Format | Budget |
|---|---|---|---|
| Day tile, 1:1 | 840 × 840 | AVIF (WebP fallback) | **≤ 90 kB** |
| Signature tile, 2:1 | 1680 × 840 | AVIF | **≤ 150 kB** |
| Page hero, 16:9 | 2400 × 1350 | AVIF | **≤ 240 kB** |
| Homepage total (1 wide + 16 tiles) | — | — | **≤ 1.6 MB**, only the first 6 tiles eager, rest lazy |
| LCP image | signature tile | preloaded | **≤ 150 kB** |

**Consent and licensing — mandatory, no exceptions:**
- Written permission from the photographer for any image not shot by the client.
- Written permission from any recognisable person, especially guests and Berber hosts.
- No images scraped from Google, TripAdvisor, hotel sites or Instagram. A luxury operator
  cannot be caught using someone else's photograph.
- Record the source for each file — we will store it alongside the asset.

---

## 3. The request list

**Priority is data-derived, not taste.** Tier 1 is every place appearing in **4 or more** of the
23 itineraries — these are the 16 tiles that carry the homepage. Tier 2 completes the catalogue.
Tier 3 is brand and trust imagery.

### Coverage after folding in the full `/public` pool

I opened every one of the 37 root-level images and placed each by what it actually depicts
(thumbnailed via `sharp` first — two AVIFs are unreadable by direct inspection).

**What the root pool actually contains:**

| Place | Images | Notes |
|---|---|---|
| Marrakech | 8 | Koutoubia ×3, Jemaa el-Fnaa at dusk, Menara pavilion, palmeraie camels, ramparts, rooftops against a snow-capped Atlas |
| Fes | 7 | Chouara tanneries from above, Al Quaraouiyine courtyard, Bab Bou Jeloud, Marinid-tomb panorama, Royal Palace doors |
| Casablanca | 6 | Hassan II ×4, port at night, Place Mohammed V Art Deco |
| Tangier | 5 | Kasbah over the bay, corniche, old-town walls, skyline from the sea |
| Chefchaouen · Essaouira · Aït Ben Haddou · Imlil · Ourika · Agafay · Ouzoud | 1 each | |

**Result: 6 of the 16 Tier 1 places are now covered. 10 are not.**

| Covered by the root pool | Still uncovered |
|---|---|
| 02 Fes medina · 05 Aït Ben Haddou · 07 Casablanca · 08 Chefchaouen · 09 Marrakech · 16 Tangier | **01 Middle Atlas cedars · 03 Dades · 04 Desert camp at night · 06 Todra Gorge · 10 Rabat · 11 Tizi n'Tichka · 12 Ziz / Midelt · 13 Ouarzazate · 14 Skoura & Valley of Roses · 15 Volubilis** |

**The pattern matters more than the count.** The pool covers the four departure cities and the
four day-trip destinations — the places the client sells *from*. It contains nothing at all from
the southern desert route: no Dades, no Todra, no dunes, no Atlas pass, no kasbah road. That
route is what the multi-day tours actually *are*, and it is exactly the part with no photography.

Note also the redundancy: 26 of 37 images serve four cities, while ten Tier 1 places have none.

**Licensing question for the client, not an inference:** several of these read as professional
stock rather than trip photography. Before launch we need to know, per image, which are his and
which were sourced — see the consent and licensing rules above. I have not guessed.

### Tier 1 — the homepage wall (16 shots, blocking)

| # | Shot | It must show | In N trips | Also used for |
|---|---|---|---|---|
| 01 | **Middle Atlas cedar forest**, Azrou / Ifrane | Cedars, ideally Barbary macaques | 14 | Fes ↔ Sahara transit days. Currently covered by `it-cedar.jpg` on the Midelt→Fes rule only; the four other transit rules that pass Azrou have no cedar image |
| 02 | **Fes medina** | Chouara tanneries from a terrace, or Al Quaraouiyine's gate | 13 | Fes city page hero |
| 03 | **Dades valley** | The switchback road or the kasbah-studded valley floor | 12 | — |
| 04 | **Desert camp at night** | Lit tents among dunes, stars if possible. Must look *luxury*, not budget bivouac | 11 | Sells the single most-booked night |
| 05 | **Aït Ben Haddou** | The full ksar from across the river | 9 | Excursion page |
| 06 | **Todra Gorge** | Canyon walls with the river and a figure for scale | 8 | — |
| 07 | **Casablanca, Hassan II Mosque** | Ocean-side, minaret full height | 8 | Casablanca city page hero |
| 08 | **Chefchaouen** | Blue lane at golden hour, no crowds | 8 | Excursion + city page |
| 09 | **Marrakech, Jemaa el-Fnaa** | Dusk, Koutoubia in frame | 7 | Marrakech city page hero |
| 10 | **Rabat, Kasbah of the Udayas** | Blue-and-white lane or the Hassan Tower | 6 | — |
| 11 | **Tizi n'Tichka pass** | The road and the High Atlas, weather visible | 4 | — |
| 12 | **Ziz valley / Midelt** | The palm corridor from the overlook | 4 | — |
| 13 | **Ouarzazate** | Taourirt kasbah or the studios gate | 4 | — |
| 14 | **Skoura & Valley of Roses** | Palmery or Kasbah Amridil; roses if shot in April–May | 4 | — |
| 15 | **Volubilis** | Standing columns with the plain behind | 4 | The one guided-entry site on the Grand Traverse |
| 16 | **Tangier** | Kasbah looking to the Strait, or Cap Spartel | 4 | Tangier city page hero |

### Tier 2 — catalogue completion (11 shots)

| # | Shot | It must show |
|---|---|---|
| 17 | **Erg Chebbi at sunrise** | Dune crest, long shadows — distinct from the night camp shot |
| 18 | **Camel trek** | Caravan in profile against the dunes, late light |
| 19 | **Merzouga 4×4 / Khamlia** | Gnawa musicians or a nomad family encampment |
| 20 | **Rissani souk** | Market density, real trade |
| 21 | **Draa valley, Agdz** | Palm corridor between dark ridges |
| 22 | **Essaouira** | Skala ramparts and the blue boats |
| 23 | **Meknes** | Bab Mansour |
| 24 | **El Jadida / Oualidia** | The Portuguese cistern or the lagoon |
| 25 | **Imlil, High Atlas** | Village and Toubkal behind — *excursion product* |
| 26 | **Ourika valley** | Setti Fatma falls or the river terraces — *excursion product* |
| 27 | **Agafay stone desert** | The rocky expanse, Atlas on the horizon — *excursion product* |
| 28 | **Ouzoud falls** | Full drop with scale — *excursion product* |

### Tier 3 — trust and brand (6 shots, fixes the About gap)

| # | Shot | It must show | Why |
|---|---|---|---|
| 29 | **The founder** | A real portrait, natural light, no stock energy | There is currently no named human on the site asking for a 30% wire transfer |
| 30 | **The team / drivers** | 2–4 people, in uniform or beside a vehicle | "Expert drivers" is asserted and unillustrated |
| 31 | **The fleet** | The actual Mercedes V-Class / Land Cruiser, clean, on location | The site names specific vehicles it never shows |
| 32 | **A guest moment** | Real guests, consent obtained, mid-trip | Replaces the three fabricated testimonials |
| 33 | **Riad interior** | A property actually used, courtyard or room | Accommodation is the price justification and is invisible |
| 34 | **The desert camp by day** | Interior of a tent, the bed, the bathroom | Buyers paying $4,800 want to see where they sleep |

### Also needed, not photography

| Item | Why |
|---|---|
| Named accommodation per night, all 22 city tours | Only the Grand Traverse names properties. This is the main thing separating a $4,800 trip from a $1,200 one |
| Price per tour (22) | 21 of 23 itineraries have no price; the homepage promises "Fixed Pricing" |
| Per-tour inclusions/exclusions | One global list currently promises camel trekking on tours that never reach a dune |
| Company registration / licence number, street address | Required before asking for an international bank transfer |
| Real reviews (Google or TripAdvisor place ID) | To replace 3 fabricated testimonials and 22 invented review counts |

---

## 4. What we do while we wait

- Build against `/generated/` images, every one visibly flagged **PLACEHOLDER** in the UI.
- The flag is a component state, not a hack — removing it is a data change, not a rebuild.
- No launch to production while Tier 1 is incomplete.
