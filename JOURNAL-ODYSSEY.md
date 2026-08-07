# Journal entry 01 — The Odyssey in Morocco

Research, copy and image brief for the first `/journal` entry. The section itself is not
built yet; this is the content it will carry.

---

## 1. Sourcing — what we can actually stand behind

The client's instruction was to separate confirmed from reported, because every competitor
blurs it. Below is the split as the evidence actually supports it, which differs slightly
from the brief in one place.

### Confirmed — consistent across independent reporting

| Fact | Detail |
|---|---|
| **Aït Ben Haddou** | The ksar stood in for the city of **Troy** |
| **Essaouira** | Atlantic coast and sea walls — the Trojan Horse sequence and Odysseus's departure |
| Format | Shot on the new **IMAX 70mm** camera system |
| Scale | **Six countries**, a **91-day** production |
| Release | **17 July 2026** |
| Sets at the ksar | **~60 temporary structures**, including a **pillared Temple of Athena** and **city gates**, covering about **2.5 acres** (110,000 sq ft) |

### Reported, not confirmed

Named in secondary coverage and enthusiast location databases rather than by the production:

- **Tahannaout**, Al Haouz — a market town ~20 miles south of Marrakech, described as
  carrying "additional city scenes"
- **Marrakech**
- **Ouarzazate**
- **Dakhla / Dune Blanche**, Western Sahara — reported as the isle of **Ogygia**, where
  Odysseus meets Calypso

> **A correction to the brief worth making.** Tahannaout and Dune Blanche are named with
> unusual specificity by one location database — enough to be interesting, not enough to be
> confirmed. A single enthusiast source is not confirmation, so they stay in the reported
> tier. Being the operator that holds that line is the whole point of the piece.

**One thing to handle carefully:** filming near Dakhla in Western Sahara drew public
objection from Sahrawi rights groups. The article should not celebrate that location. If it
is mentioned at all, mention it factually and briefly, and do not build a travel offer
around it.

---

## 2. The hard constraint on what we promise

**The sets are gone.** All ~60 structures at Aït Ben Haddou were temporary and were removed
after production. The article must never imply a visitor can see the Temple of Athena, the
gates, or any standing set. What a traveller sees is the ksar itself — which is the actual
draw, and has been for a thousand years.

The honest line is: *we take you to the place that played Troy, not to a film set.*

---

## 3. How it routes into the catalogue — measured, not guessed

Computed from the live catalogue against `places.ts`:

| | Count |
|---|---|
| Itineraries reaching **Aït Ben Haddou** | **20 of 23** |
| Itineraries reaching **Essaouira** | **4 of 23** |
| Itineraries reaching **both** | **3** |

**The three that reach both film locations:**

- `casablanca-15-days` — 15 Days Grand Tour From Casablanca
- `casablanca-12-days` — 12 Days Tour from Casablanca
- `tangier-14-days` — 14 Days Tour From Tangier to Casablanca

**A precise fact worth leading with, because competitors will get it wrong:** the Grand
Traverse reaches **Essaouira but not Aït Ben Haddou**. It is our signature trip and it does
*not* cover both locations. Saying so is exactly the credibility this piece is meant to buy.

**Dakhla needs its own flight.** It is roughly 1,200 km south of Essaouira. It does not fit
any overland route in the catalogue and the article must not imply otherwise.

**Links the article should carry:** `/places/ait-ben-haddou`, `/places/essaouira`, the three
itineraries above, and `/customize` for anyone wanting both locations on their own dates.

---

## 4. Image brief

Same house style as the rest of the site's photography, so these sit in one set.

### The legal constraint, stated plainly for whoever generates these

Homer's *Odyssey* is public domain and the myth is free to depict. **Nolan's film is not.**
Do not reproduce his shot compositions, set design, costume design, colour grade, or any
recognisable actor or likeness. No film stills, posters or cast photography anywhere in the
piece. Render the ancient story in the real Moroccan location **as if we photographed it
ourselves**.

### House style — prepend to every prompt

> Documentary travel photography, shot on a full-frame camera with a 35mm lens. Natural
> light, restrained contrast, true-to-life colour with warm earth tones — no HDR, no
> orange-and-teal grade, no oversaturation. Landscape orientation, 3:2. Compose the subject
> inside the central square of the frame so the image survives a 1:1 crop, and keep the top
> corners uncluttered. Deep focus, horizon level, no lens flare.

### Negative — append to every prompt

> No text, no watermark, no logos. No recognisable faces or actors. No modern clothing,
> vehicles, signage or tourists. No film-set lighting rigs, cranes or crew. No illustration,
> painting, 3D render or CGI look. No fisheye, no tilt-shift, no vignette. No cyan sky, no
> magenta sunset. Not a movie still and not a poster.

### The four

| filename | Shot | It must show |
|---|---|---|
| `journal-odyssey-horse.jpg` | **The Trojan Horse on Essaouira's sand** | A vast weathered wooden horse standing half-buried in wet Atlantic sand at low tide, seen from the beach at an angle. The ochre sea ramparts and white medina of Essaouira behind it, gulls, spray in the air. Overcast Atlantic light with a low sun breaking through. The horse is rough, plank-built and clearly ancient — a mythic object in a real modern-day place. |
| `journal-odyssey-troy.jpg` | **Aït Ben Haddou as a walled ancient city at dusk** | The fortified earthen ksar rising from its hillside above the Ounila, read as a walled city of the Bronze Age: firelight in the windows, smoke rising from the terraces, the mud-brick towers dark against a deep dusk sky. No modern structures, no cars, no signage. The real ksar, lit as a city rather than as a monument. |
| `journal-odyssey-ships.jpg` | **Ships launching from the Atlantic coast** | A line of long low wooden ships with single square sails being pushed off a broad empty Atlantic beach into grey-green surf at first light, seen from behind and above. The Essaouira coastline receding into haze. Wet sand, long reflections, cold northern light — the departure, not the arrival. |
| `journal-odyssey-ounila.jpg` | **The Ounila valley from the ksar's viewpoint** | The view south from the top of Aït Ben Haddou: the Ounila river threading a green strip of palms and small fields between bare red mountains, the kasbah country running to the horizon in layers. Late afternoon, long shadows, no figures. Pure landscape — the country the story is set in. |

**Spec:** 3:2 landscape, long edge ≥ 2400 px, JPEG or PNG unedited, subject inside the
central square, top corners quiet.

**Judge the four together, not one at a time.** They will appear in sequence down a single
article. If one is noticeably warmer, darker or more saturated than the rest, regenerate it
to match the set rather than keeping it because it is the best single image.

---

## 5. Still to build

- `/journal` as a section on the plane system — index route plus `/journal/[slug]`
- This entry as the first slug
- Per-page metadata, OG, **Article JSON-LD**, sitemap entries for the section and each entry
- Journal linked from the navbar and footer

---

## Sources

- [Where Was The Odyssey Filmed? — NBC Insider](https://www.nbc.com/nbc-insider/where-was-the-odyssey-shot)
- [The Odyssey Filming Locations — movie-locations.com](https://movie-locations.com/movies/o/Odyssey.php)
- [The Odyssey Filming Locations — G Adventures](https://www.gadventures.com/blog/the-odyssey-filming-locations/)
- [Christopher Nolan urged to suspend filming in occupied Western Sahara — Yahoo News](https://www.yahoo.com/news/articles/christopher-nolan-urged-suspend-filming-165500089.html)
