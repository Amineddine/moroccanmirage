# ASSETS.md — image generation brief

Everything needed to generate the ten interim place images, and nothing else. The coverage
argument and the request list for real photography live in [PHOTOGRAPHY-GAP.md](PHOTOGRAPHY-GAP.md).

**These are placeholders with a shelf life.** Each lands flagged `placeholder: true` in
`places.ts`, the tile renders the flag, and the coverage meter counts it as unreal. Swapping in
a real photograph is a one-line data change, never a rebuild.

---

## 1. Design system for the imagery

The images sit inside a fixed brand. They are not free-standing pictures; they are tiles in a
wall, seen through an arch, next to each other. Generate them to live together.

| | |
|---|---|
| **Ground the images sit on** | Warm cream `#EFE7D8`, ink `#161616`, antique gold `#A8761D` |
| **Colour to favour** | Earth: ochre, rammed-earth red, sand, olive, palm green, indigo. These are Morocco's own materials |
| **Colour to avoid** | Cyan skies, magenta sunsets, teal shadows. Anything that fights the cream ground |
| **Light** | Directional natural light — low morning or late afternoon. Texture over drama |
| **Contrast** | Restrained. Shadows keep detail; highlights don't clip |
| **Register** | Documentary, not promotional. A place that exists, photographed well |

**Composition rule that matters most:** the arch mask clips the top corners of every image, and
the tile crops to a square. Keep the subject in the **central square** of the 3:2 frame and keep
the top corners quiet — sky, wall, rock. Anything important there gets cut.

## 2. Technical spec

| Requirement | Value |
|---|---|
| Aspect | 3:2 landscape |
| Long edge | ≥ 2400 px |
| Format | JPEG or PNG, unedited output |
| Filename | `place-<id>.jpg` — ids in the table below |
| Safe area | Subject inside the central square; top corners uncluttered |

## 3. House style — prepend to every prompt

> Documentary travel photography, shot on a full-frame camera with a 35mm lens. Natural light,
> restrained contrast, true-to-life colour with warm earth tones — no HDR, no orange-and-teal
> grade, no oversaturation. Landscape orientation, 3:2. Compose the subject inside the central
> square of the frame so the image survives a 1:1 crop, and keep the top corners of the frame
> uncluttered. Deep focus, horizon level, no lens flare.

## 4. Negative — append to every prompt

> No text, no watermark, no logos, no signage in English. No recognisable faces. No modern
> tourists in branded clothing. No illustration, painting, 3D render or CGI look. No fisheye,
> no tilt-shift, no vignette. No snow outside the High Atlas. No cyan sky, no magenta sunset.

## 5. The ten prompts

| id | Place | Prompt |
|---|---|---|
| `azrou-cedars` | **Middle Atlas cedars** | Ancient Atlas cedar forest near Azrou in the Middle Atlas, Morocco. Enormous gnarled cedars with broad flat crowns, dappled late-morning light through the canopy, deep leaf litter and green undergrowth. A Barbary macaque sitting on a low branch in the middle distance. Cool green mountain forest — emphatically **not** desert. |
| `dades` | **Dades Valley** | The Dades Valley in southern Morocco in late afternoon. The eroded "monkey fingers" rock formations rising above a green valley floor of poplars and small irrigated plots, red-earth kasbahs built into the slope. Warm low sun raking across the rock. |
| `erg-chebbi-camp` | **Desert camp at night** | A luxury desert camp among the orange dunes of Erg Chebbi at night. Half a dozen large canvas tents with warm lantern light glowing through the fabric, a low fire and carpets in the foreground, dunes rising behind. A dense field of stars and the Milky Way overhead. Long exposure, tripod-steady, no star trails. Refined and comfortable — not a rough bivouac. |
| `todra` | **Todra Gorge** | The Todra Gorge near Tinghir, Morocco. Sheer limestone walls three hundred metres high closing in on a narrow canyon floor, a shallow clear river running over gravel, a single small figure walking for scale. Cool shadow in the canyon with a bright sunlit strip on the upper rock face. |
| `rabat` | **Kasbah of the Udayas** | A lane in the Kasbah of the Udayas, Rabat, Morocco. Whitewashed walls painted blue to waist height, worn stone steps, a studded wooden door, potted geraniums. Late-afternoon light. A glimpse of the Bou Regreg river mouth and the Atlantic at the end of the lane. |
| `tichka` | **Tizi n'Tichka pass** | The Tizi n'Tichka pass in the High Atlas, Morocco, at 2,260 metres. The tarmac road switchbacking down a barren red-and-ochre mountainside, bare ridgelines receding in layers, big weather building over the peaks. Wide landscape, road small in the frame to show scale. |
| `ziz` | **Ziz Valley** | The Ziz Valley in southern Morocco seen from the road overlook. A dense unbroken corridor of date palms following the river between sheer red canyon walls, small earthen ksour at the palmery edge. Bright midday light, the green of the palms against red rock. |
| `ouarzazate` | **Ouarzazate** | The Taourirt Kasbah at Ouarzazate, Morocco. Crenellated rammed-earth towers and blank ochre walls with small high windows, geometric relief on the upper storeys, palm trees at the base. Warm late-afternoon side light picking out the texture of the mud brick. |
| `skoura` | **Skoura & Valley of Roses** | Kasbah Amridil rising from the palm oasis at Skoura, Morocco. An earthen fortified house with tapering towers among date palms and irrigation channels, damask roses in bloom along the channel banks in the foreground. Spring, soft morning light. |
| `volubilis` | **Volubilis** | The Roman ruins of Volubilis, Morocco. The standing columns of the Capitol and the Triumphal Arch of Caracalla on an open plain, wild grass and scattered olive trees between the stones, the Zerhoun hills behind. Golden late-afternoon light, long shadows from the columns. |

## 6. Guidelines — what to accept and what to send back

**Reject and regenerate if:**
- The subject drifts to generic desert. `azrou-cedars` especially — generators reach for dunes on
  anything Moroccan, and this is the one genuinely green place in the set.
- `erg-chebbi-camp` looks like a budget bivouac. It is the most-booked night in the catalogue and
  the single image doing the most selling.
- Architecture is invented. Taourirt, Amridil, the Udayas and Volubilis are real, specific
  buildings — a plausible-looking wrong kasbah is worse than no image.
- Anything important sits in the top corners. The arch will cut it.
- The palette fights the cream ground — cyan sky, purple shadow, heavy teal grade.

**Judge the ten together, not one at a time.** They are seen side by side in a grid. If one is
noticeably warmer, sharper or more saturated than the rest, regenerate it to match the set rather
than keeping it because it is the best single image.

**Iterating:** change one variable at a time — light, then framing, then colour. Keep the house
style and negative blocks byte-identical across all ten; they are what make the set cohere.
