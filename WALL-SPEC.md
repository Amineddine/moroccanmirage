# WALL-SPEC.md — Direction B, the wall

The tile is signed off. This specifies what the tiles assemble into.

---

## 1. Three walls, one component

| Wall | Keyed by | Count | Where | Job |
|---|---|---|---|---|
| **Places** | canonical place | ~20 | `/` (top 12) and `/places` | Answer *where does this take me* |
| **Itineraries** | trip | 23 | `/tours` | Answer *what can I buy* — this is where filtering lives |
| **Days** | day, in order | 3–15 per trip | each itinerary page | Answer *what happens on day three* |

One tile component, three walls, three content modes. Nothing else in the system needs to exist.

---

## 2. The place registry — new, and required

**Places cannot be derived from day titles.** I tried; it produces 52 "places" from 176 days
because the catalogue phrases the same destination a dozen ways:

```
Merzouga · Merzouga Dunes · Erg Chebbi · Erg Chebbi Dunes ·
Merzouga via Todra Gorge · Merzouga via Ifrane & the Ziz Valley
        → all one place
Dades · Dades Valley · Dades Gorge · Dades via Todra Gorge ·
Dades via Aït Ben Haddou · Dades Valley via Aït Ben Haddou
        → all one place
```

So: **`src/data/places.ts`**, an explicit registry of ~20 canonical places. Every day resolves to
exactly one via a `place` key added to the enrichment rules — the same first-match-wins mechanism
already in `itinerary-scenes.ts`, so this is one field on 46 existing rules, not a new system.

```ts
export type Place = {
  id: string;              // "erg-chebbi"
  name: string;            // "Erg Chebbi"
  region: RegionId;        // one of five
  blurb: string;           // canonical copy for the catalogue tile
  image: { src: string; alt: string };
};
```

**Transit days are keyed to where the day ends,** not where it passes through. *Fes to Merzouga*
crosses Ifrane, Azrou and the Ziz Valley and ends in the dunes — it is an Erg Chebbi tile, and the
waypoints stay as chips. Without this rule a 460 km day belongs to four tiles and therefore none.

---

## 3. Curation rule — as signed off, with a corrected number

The rule stands exactly as agreed: **one tile per distinct place, ranked by how many of the 23
itineraries include it, cut at a natural break, with every region represented.**

**The number moved.** I said 16, derived from 36 distinct *images* with 16 appearing in ≥4
itineraries. Keyed by *place* — which is what the rule actually says — there are only ~20 places
total and **12** appear in ≥4 itineraries. So:

- Homepage: **12 place-tiles** + the signature wide tile — a 4×3 wall, still square.
- `/places`: all ~20, plus the 4 excursion-only places (Imlil, Ourika, Agafay, Ouzoud).

The break at 4 is still real (12 places at ≥4 trips, then a fall to 3 and below). Only the count
changed, because the first count was measured against the wrong key.

**Region floor:** Sahara & gorges · High Atlas · Imperial cities · Atlantic coast · Rif & north.
Minimum two tiles each, so the wall reads as a country rather than a greatest-hits reel.

---

## 4. Tile content modes

Same component, two sources of copy:

| Mode | Eyebrow | Body copy | Foot rail |
|---|---|---|---|
| **Catalogue** (places wall) | place name | `place.blurb` — canonical | *"In 11 itineraries"* → place page |
| **Itinerary** (day wall) | `Day 06 · place` | that tour's own `description` | drive, hotel, meals |

### Pricing — one price, deliberately

Per the client: **only the Grand Traverse carries a published price ($4,800), and it stays a
separate signature product.** The 22 city tours are quote-on-inquiry and will not be priced.

This changes what the tile makes unhideable. The original argument for Direction B was that
product *is* the container — you cannot render the wall without rendering prices. With one price
across 23 itineraries that no longer holds, so the foot rail carries the facts that do exist:

| Tile | Foot rail |
|---|---|
| Place | *"In 11 itineraries"* → place page |
| Itinerary | *"8 days / 7 nights · from Marrakech"* |
| Day | drive · overnight |
| **Signature (Grand Traverse only)** | **`$4,800 per person · final` · 01 April 2027** |

No `.missing` price state, no "No price", no disabled price filter — absence of a price is the
normal condition, not a gap, and drawing it 22 times would be noise. The single price appears in
one place and reads as the exception it is.

**Consequence to action:** the homepage pillar *"Fixed Pricing. Transparent pricing. No surprises,
no hidden fees, ever"* must be deleted. It was already on the cut list; with no published prices
it is now a promise the site visibly does not keep.

A day appearing in 11 itineraries has 11 slightly different descriptions in the repo. The catalogue
tile must not pick one arbitrarily — it uses `place.blurb`, written once. This is the only new copy
the wall requires.

---

## 5. Filtering — on `/tours`, not on places

Filtering 20 places is pointless; filtering 23 itineraries is the actual buying decision.

**Facets:** length (3–5 / 6–8 / 9–12 / 13–15 days) · departure city (4) · region touched (5).

No price filter. With one published price there is nothing to filter on, and a disabled control
would only advertise the absence.

**Behaviour:** filters are URL state (`/tours?len=6-8&from=marrakech`) so results are linkable and
indexable. Re-layout is FLIP — tiles translate to new positions, nothing fades. Result count is
announced to screen readers via `aria-live="polite"`.

---

## 6. Place page — the inversion

`/places/erg-chebbi`. The commercial core of the concept and the strongest SEO surface we have
("Erg Chebbi tour" and "Merzouga desert tour" are real search volume; "Moroccan Mirage" is not).

1. The place tile, enlarged to the 2:1 wide variant.
2. `place.blurb`, extended.
3. **"11 itineraries include this day"** — a list of trips with length, departure city, price,
   and *which day number* it falls on in each.
4. The neighbouring places on those routes, as tiles.

This is the page that turns a browse into a shortlist, and it exists only because tiles are
place-keyed. `TouristAttraction` JSON-LD, each linked itinerary as a `TouristTrip` offer.

---

## 7. Itinerary page — a stack, not a grid

A grid is for scanning; an itinerary is read in sequence. So the day wall is a **single column of
wide (2:1) tiles in day order** — same component, wide variant, no grid. At 390px the wide tile
falls back to the square layout, stacked.

Above the stack: trip summary (days, route, departure city, price or its absence, dates if fixed),
inclusions and exclusions, and the coverage meter for that trip.

---

## 8. Coverage meter — a component, not a banner

Reads real counts at build time. Appears on `/places`, `/tours` and every itinerary page.

```
Hotels named        12/176  ▓░░░░░░░░░░░░░░░
Real photographs     6/16   ▓▓▓▓▓▓░░░░░░░░░░
Inclusions per tour  1/23   ▓░░░░░░░░░░░░░░░
```

Prices are **not** a coverage metric — one published price is the intended end state, not a gap.

Incomplete tiles carry a hairline tick in the spandrel; the meter carries the number. The gap is
declared **once per wall**, not once per tile — see the coverage stress test. It stays after launch,
because it is the only thing on the site that tells the truth about how documented the catalogue is.

---

## 9. Responsive, motion, accessibility

- **Columns** 4 → 2 at 720px. Never 3 — odd columns break the logo's mirror symmetry.
- **390px** loses one data line and the chip row; keeps arch, day marker, title, trip count, price rail.
- **Motion** is one idea: tiles arrive by revealing the arch mask upward, staggered along the
  diagonal — zellij is laid, not faded in. 240ms, `cubic-bezier(.22,1,.36,1)`, stagger 28ms, once.
  Under `prefers-reduced-motion` tiles are simply present. No parallax, no scroll-jacking, no counters.
- **Semantics** the wall is `<ul>`, each tile `<li>` containing one `<a>` covering the tile; the tick
  is `role="img"` with a label; the meter is a real `<progress>` or `role="meter"` with `aria-valuetext`.
- **Contrast** ink `#161616` on cream `#EFE7D8` is 14.8:1. The gold `#A8761D` is used for hairlines,
  grout and 9–10px mono labels; at that size it must sit on cream at ≥4.5:1 — `#8F6F14` is the text
  gold, `#A8761D` the line gold. They are not interchangeable.
- **Focus** 2px `#A8761D` outline, 2px offset, on the tile's anchor.
- **CLS** every tile is `aspect-ratio: 1/1` with the image `fill` — zero reflow, no exceptions.

---

## 10. Data changes required

| Change | Size | Blocks |
|---|---|---|
| `src/data/places.ts` — ~20 places, id/name/region/blurb/image | new file | everything |
| `place` key on 46 enrichment rules | one field × 46 | everything |
| Per-tour `included`/`excluded` on `Tour` | schema + client data | correct inclusions per trip |
| `overnight` per day on the 22 city tours | client data | the hotel line |
| Delete `reviews` from `Tour` | 22 deletions | nothing — it is fabricated |
| Delete `STATS`, `TESTIMONIALS` from `site.ts` | 2 exports | nothing — both fabricated |

---

## 11. Open — decide before build

1. **`place.blurb` × 20** is the only new copy. I write drafts, client approves? Or client writes?
2. **Excursions** are single-day products that are also places (Imlil, Ourika, Agafay, Ouzoud).
   Do they live on the places wall as buyable tiles, or stay a separate section? I lean: one wall,
   the tile shows *"Day trip · from Marrakech"* instead of a trip count.
3. **Airport transfers** — service #3 has no page at all. Out of scope for the wall, but it
   needs somewhere to live.
4. **`/days`** — do we ever expose all 176 days as a browsable wall, or do days only exist inside
   itineraries? I lean strongly to the latter; 176 near-duplicate tiles is the noise problem the
   curation rule exists to prevent.
