# Haute gamme rebuild: Direction II "Lime" (chosen 2026-11-11)

Checkpoint page (directions, map prototype, audit tables): https://claude.ai/artifact/EJSy8ujrt3PmsVoK7HkV7h
Branch `redesign/haute` (from `redesign/full-sun`). Never touch `main`, never push or deploy without asking.

## State at the end of session 1 (2026-11-11)

| Phase | State | Commit |
|---|---|---|
| 1. Foundations | Done | `5a81a5c` |
| 2. Templates | Done (see notes) | `8c2a7b0` |
| Map prep | Route export + tsx | `b6a8a6b` |
| 3. Map system | Components written; **build script not written**; no map JSON exists yet | — |
| 4. Content | **Not started**: `content/journeys/` does not exist | — |
| 5. Polish | **Not started**: no Lighthouse, no axe, no 4-width screenshot set, no recordings, no 3-voice review | — |

The whole project type-checks (`npx tsc --noEmit`). A production build has **not** been run on this branch yet.

### What exists
- **Type**: `src/fonts/ysabeau-var.woff2`, `ysabeau-office-var.woff2` (OFL, Latin, upright only) via `src/app/fonts.ts`; static TTFs in `src/og/` for share cards.
- **System**: `src/app/globals.css` (tokens, layout, chrome, components, motion), `src/app/pages.css` (Lime styles for the older page markup: `.field`, `.shead`, `.split`, `.board`, `.cards`, `.trip`, `.plan*`, `.sent`, `.art*`, `.claim*`, `.lost*`). Form wrapper class is `.fld` (renamed so it no longer collides with the old `.field` section class).
- **Motion**: `src/lib/motion-script.ts` (inline in `<head>`, before first paint: adds `html.js`, one IntersectionObserver sets `data-in` on `.rv`, `.rv-lines`, `.rv-ph`, `.rv-rule`, `.rv-fall`). `components/lime/Motion.tsx`: `Transitions` (View Transitions crossfade through lime on same-origin links) and `BookBar` (phone booking bar). Heroes use the CSS "noon" sequence. Reduced motion shows the still state.
- **Chrome**: `components/lime/Nav.tsx` (split nav around the logo, sheet menu with focus trap), `Chrome.tsx` (footer), `Ui.tsx` (`JsonLd`, `Pic`, `Lines`, `Hero`, `Crumbs` with BreadcrumbList, `Facts`, `Faq` with FAQPage, `Head`).
- **Catalogue**: `src/lib/catalog.ts` merges the 22 city tours, the Grand Traverse and `journeys()` from `src/lib/journeys.ts` (reads `content/journeys/*.json`; types `Journey`, `JourneyDay`, `Leg`, `Kind`). `src/lib/price.ts`: `fromPrice()` gives "From $X per person" (currency-aware). New departure cities in `src/data/tours.ts` + `AIRPORTS`: agadir (AGA), ouarzazate (OZZ), oujda (OUD); Agadir and Oujda have no photograph (pages open without a hero).
- **Journey page**: `src/lib/trip.ts` (view model `TripView`; adapters `fromTour`, `fromJourney`, `fromGrand`; `tripFor`, `tripParams`), `components/lime/TripPage.tsx`, `/tours/[city]/[tourId]` and `/tours/the-grand-traverse` use it. Offer JSON-LD only where a price exists.
- **Pages rebuilt in Lime**: home, `/tours` (`components/lime/TourFilter.tsx`: `?len ?from ?region` kept, `?kind` added, 16–20 day bucket), `/tours/[city]`, journey page, Grand Traverse, 404, share cards (`src/og/card.tsx`; tour card route covers journeys).
- **Pages on the compatibility layer** (words unchanged, old `components/fs/*` re-implemented in Lime: `PageHead`, `Sign`, `Btn`, `Media`): about, contact, privacy, terms, places (index + detail), journal (index + Odyssey article), excursions (index + detail), customize. Each still deserves a bespoke Lime pass in polish. `fs/Blocks.tsx`, `fs/Airports.tsx`, `fs/ContactForm.tsx`, `fs/Planner.tsx` keep their markup and are styled by `pages.css`.
- Removed: Full Sun fonts, `SunScript`, `RouteEffects`, `site/*`, `lib/sun.ts`, old `TourFilter`.

### Known issues
1. **Hydration warning (development only).** The head script sets `data-in` on reveal elements before React hydrates, and React's dev build reports the extra attribute ("A tree hydrated but some attributes … didn't match"). Production does not log or patch attribute differences, so users are unaffected. Options if it must go: activate the observer only after hydration for elements below the fold, or move reveal state to a wrapper React doesn't render.
2. `src/app/sitemap.ts` lists `TOURS` only: add `journeys()` URLs (and Agadir/Ouarzazate/Oujda city pages are already in `CITY_IDS`).
3. `Planner` matches against `TOURS` only: pass the unified catalogue so new journeys can match (and the new cities appear in "Where do you land?").
4. `src/app/tours/page.tsx` uses `<a href="/customize">`: switch to `Link`.
5. Old share-card routes still pass `ground`/`plate` props (ignored now; harmless).
6. `docs/source/` (the supplier file) is untracked by design; decide whether it belongs in git.

## Session 2 (2026-11-11): decisions and the visual overhaul

### The user's decisions this session
- **Every tour gets the full detail** of the imported ones (day-by-day overnight, meals, lodging, distances, included / not included, practical facts, questions), written at length: "people like details".
- **City tours (22, not the Grand Traverse): half board.** Breakfast and dinner daily, lunch not included (day 1 dinner only; last day breakfast only). The Grand Traverse keeps its own data.
- **Not included on every tour**: international flights, travel insurance, tips (the Grand Traverse already lists them); city tours also lunch, drinks, monument tickets.
- **Prices for the 22 city tours**: propose them from the new tours' per-day rates; the user will adjust. Keep them in one file (`src/data/prices.ts`).
- **Home hero**: a transparent animated map over the photograph (done: `components/lime/HeroMap.tsx`, `public/maps/hero.json`).
- **Above all, animation in context, and no bland sections.** The user found the site "not luxury at all": text-only sections, a planner without photographs, the home Odyssey teaser without a picture, text unreadable over photos, clipped animated letters, overlapping text. See the overhaul list.

### State at the end of session 2 (2026-11-11, after `531a705`)
- **Deployed to production** (www.moroccanmirage.com) at the user's request, from this branch, with `npx vercel deploy --prod --yes`; `.vercelignore` now keeps `scripts/map/sources`, `scripts/map/node_modules` and `docs/source` out of uploads. The branch is not pushed and `main` is untouched.
- Phase 4 done: `60909e8` (25 journeys and the quad excursion, logs in `docs/haute/content-log.md`) and `b0c8370` (the city tours' half board, overnights, inclusions and proposed prices in `src/data/prices.ts`, for the client to confirm).
- Photos: the Ouarzazate, Azrou (macaque) and Volubilis images the user remembered are the AI-generated set (`3adf219`, removed in `88431a8` under the brief's no-AI rule). Not restored; the user was told and can override.
- **Phase 5, Lighthouse mobile on production** (lighthouse@12.8.2 via npx; it is not in node_modules, so `scripts/audit/lh-run.sh` must call npx): Accessibility, Best Practices and SEO 100 on home, /tours, a journey and /customize. **Performance fails the 95 target**: home 45 (LCP 4.3 s, TBT 3,470 ms), /tours 63 (LCP 3.2 s, TBT 2,990 ms), journey 66 (LCP 3.1 s, TBT 1,150 ms), /customize 71 (LCP 2.7 s, TBT 1,240 ms); CLS 0 everywhere. Flagged: main-thread work and bootup time, render-blocking resources, legacy JavaScript, unsized responsive images, forced reflow. Suspects to profile first: the home page's client components (HeroMap draws ~100 SVG paths after load; OverviewMap and MarketTabs' world map hydrate on the same page; JourneyCard is client-side inside TourFilter with every card's sketch and the outline in the payload); the `noon`/`drift` hero animations on a large image; the head motion script; Next's legacy polyfills (set a modern `browserslist`).
- Still to do in Phase 5: the performance work above, axe at 375 and 1440, screenshots at 375/768/1440/1920, recordings of the key animations, the three-voice review, sitemap (`journeys()` and the quad excursion), the Planner/`TOURS` known issue is already fixed (the new planner matches the whole catalogue), and the final report (renamed tours with prices, every data fix, distance changes, overlaps, flags for the client, improvisations, self-score).

### State (session 2, after `c1172c4`)
- Phase 3 done (`88b2ef5`): `npm run maps` builds every map, the overview, the hero map, the planner outline, card sketches, route-stats and `docs/haute/distances.md`. `node scripts/map/build-world.mjs` builds the flight map (needs `sources/land-110m.json`: world-atlas@2.0.2 land-110m from jsdelivr).
- Overhaul done (`c1172c4`): items 1–8 below, the one-click navigation fix (Transitions no longer wraps router.push in a View Transition) and the hydration warning (task 3: the reveal script waits for `window.__mmHydrated()`).
- **Stopped here (context limit), 21 of 25 journeys written, maps built (`npm run maps`), `tsc` clean, nothing of Phase 4 committed yet.** Written since the list below: the-happy-valley, coastal-walks-and-thalasso, the-long-way-east, by-rail-to-tangier-and-fes, twenty-days-the-whole-of-morocco, marrakech-and-the-foothills, the-imperial-cities-and-the-middle-atlas, the-imperial-cities-self-drive, the-anti-atlas-and-the-saharan-coast, the-southern-pistes-to-chegaga, saffron-argan-and-the-tizi-n-test, the-southern-circle. **Still to write**: RAKSKRZAT (digest read: D3 Marrakech–Demnate–Imi n'Ifri natural bridge (30 m arch)–Skoura 270 km 5 h 45 by 4×4; D4 Skoura palm-grove walk then Ouarzazate, 40 km source vs 44 routed (+11%: correct to 44, about 45 min); D5 the amethyst track by 4×4 to Igarnane, 120 km, lunch included; D6 Fint oasis and the film studios, 45 km, lodging blank → Ouarzazate (fill from the neighbouring night); D7 Ouarzazate–Aït Ben Haddou–Telouet–Marrakech 200 km 5 h; "ANREISE" rewritten; D2 Majorelle with a guide and a calèche ride), GRTOURCAR (self-drive, 18 days; distance corrections in the Phase 4 list below; saffron lunch/entry included; Val d'Argan visit and wine tasting not included), LXSATSKSBH (approved voice sample on the checkpoint), VOYAGEAUTOURDEMARRAKESCH (add day 1), QDRAK (excursion `quad-palmeraie`, $277; add to `src/data/excursions.ts`). Then: content-log entries for every journey after TREKDRA (fixes are noted in each file's notes and in this plan's Phase 4 list); the city tours' detail and prices (`src/data/prices.ts`, half board, overnight from route-stats); sitemap/Planner known issues; Phase 5.
- Phase 4 progress (uncommitted until the phase ends): journeys written: figuig-and-the-desert-line, todra-and-the-dunes-in-three-days, two-nights-in-erg-chebbi, a-week-in-the-deep-south, four-days-in-marrakech, walking-the-draa-dunes, the-tazzarine-walk, the-saghro-traverse, the-valley-of-roses-on-foot. Next: VALLBOUG (hub at Aït Bouguemez, loops; places looked up: Arous 31.6132,-6.4912; Timit 31.6592,-6.4376; Aït Imi 31.6528,-6.4059; Aguerd Ouzrou 31.6538,-6.4386; Sidi Moussa 31.6586,-6.4332), RANDOTHALA, TRNDESERT, VGTRNMRC, MOROCO20JRS, LUXSRAK, VIMPMATLS, TATATLNTC, MERDSRT8J, SFNARGN, FNTSUDMRC, GRTOURCAR, LXSATSKSBH, VIMP8JR, RAKSKRZAT, VOYAGEAUTOURDEMARRAKESCH, QDRAK. Every fix goes in `docs/haute/content-log.md` (entries written up to TREKDRA; add Tazzarine, Saghro, Valley of Roses). Trek camps not in OSM are in the gazetteer with `approx: true` (pin note "Position approximate"). Journeys with no photo of our own have `"hero": ""`. `JourneyDay.altitude` renders as "On foot" in the day facts. Digest helper: scratchpad `digest.cjs REF`.
- Phase 4 model: `content/journeys/figuig-and-the-desert-line.json` is the model for every journey (highlights, practical, faq, notes, legs with via ids; `each` for there-and-back legs). Next: the other 24 journeys and QDRAK (`quad-palmeraie` in DAY_TRIPS; add it to `src/data/excursions.ts`), then the city tours' detail (half board, overnights, lodging, included/excluded, prices in `src/data/prices.ts`), then `npm run maps`, then Phase 5.

### Visual overhaul (audit at 1440 px, session 2)
1. Hero legibility: dark text over busy photos on /tours, city pages, journey pages → scrim and light text by default; the home keeps dark text on its light sky.
2. Reveal masks clip glyphs (`.rv-lines`): give the masked lines room for ascenders and descenders.
3. Compat breadcrumbs render as numbered lists (/customize, /contact).
4. Home: promises (text only) → photograph + a road drawn through four stations; camp caption collides with the sentence; "Ways to travel" rows draw their own line style (road, rail, foot) with a photograph; "Plan first, pay later" → stations on a drawn line; "Before you book flights" → a flight arc from the chosen country to Casablanca, drawn on a world map; journal teaser gets its photograph.
5. /customize: photo-led choices, a live engraved map that redraws the journeys that still fit (OverviewMap `visible`), a progress line drawn as a route; fix the progress bar running into the WhatsApp button.
6. Journey cards: the journey's own route sketched over its photograph on hover and on arrival.
7. City pages and place pages: the overview map filtered to that city's or place's journeys.
8. Contact: photograph, breadcrumb fix.

## Phase 3: the map system

### Files
- `scripts/map/` (ESM, own `package.json`; run `npm install` there for d3-geo, d3-contour, d3-array, simplify-js, pngjs): `gazetteer.mjs` (Nominatim-checked coordinates), `legs.mjs` (103 source road legs + 8 rail legs with via-points), `build-base.mjs`, `rail.mjs`, `route-legs.mjs`, `build-tdoujda.mjs`, `build-mapkit.mjs`, `fetch-tiles.mjs`. These were moved from scratch and **still read `raw/` and `tiles/`: change to `sources/` and `sources/tiles/`**.
- `scripts/map/cache/` (committed): `osrm-cache.json` (routed geometry, polyline6, keyed by `lon,lat;lon,lat…`), `rail-legs.json`, `road-check.json` (audit results), `base.json` (projected base layers, Lambert conformal conic, parallels 29.5/35, rotate 6, 1000-wide frame; `proj.scale`/`translate` stored), `routes-export.json`.
- `scripts/map/sources/` (gitignored, 39 MB; refetch if missing): Natural Earth `mar.geojson` (Morocco point of view), `rivers-osm.json`, `rail.json` (OSM `railway=rail`, no service tracks), terrarium tiles z8 in `tiles/8`. Profiles need z11 tiles, fetched on demand.
- `scripts/export-routes.ts`: run `npx tsx scripts/export-routes.ts` (it must stay outside `scripts/map`, whose `"type": "module"` breaks the `@/` imports). It writes `routes-export.json` with `{ routes: [{id, days, stops, dayEnds, city}], coords, names, excursions: [{id, title}] }`. Day *n* runs from `stops[dayEnds[n-2]]` (or `stops[0]`) to `stops[dayEnds[n-1]]`. **Still needed**: excursion origin and destination (data has no `from`; Chefchaouen's origin is unconfirmed: Fes or Tangier) and the excursion place ids.

### Still to write: `scripts/map/build-maps.mjs`
For every city tour, the Grand Traverse, every journey and every day trip: route each leg (road → OSRM with the cache; rail → OSM graph shortest path, **first bridge gaps under ~200 m: the old Tangier–Sidi Kacem line is disconnected and gives 372 km instead of ~300**; foot/camel/track → via-points), project with the `base.json` projection, simplify, frame each journey (extent + padding), crop the base layers to the frame, sample elevation for pass days (Tizi n'Tichka 2,260 m, Tizi n'Test) and for treks (use the source altitudes as marks), then write the three outputs below.

### Data formats the components expect
`public/maps/<id>.json`, read by `components/lime/JourneyMap.tsx` (id = tour id, journey slug, `grand-traverse`, or excursion id):
```ts
{
  viewBox: [x, y, w, h],
  layers: { mar: string, others: string, border: string, rivers: string, relief: Record<"1000"|"1250"|…, string> }, // SVG path data, cropped
  legs: { day: number, mode: "road"|"rail"|"foot"|"camel"|"track", d: string, len: number /* projected length */, km?: number, walk?: boolean }[],
  stops: { id, name, x, y, kind: "overnight"|"via"|"pass"|"visit", days: number[], label: [dx, dy] /* -1|0|1 */, note?, nights?, meals?, lodging?, photo?: { src, alt, cap } }[],
  stopOfDay: Record<string /* day */, string /* stop id */>,
  profile?: { day: number, points: [km, metres][], marks: [name, km, metres?][] /* metres = a pass, drawn gold */ }
}
```
`public/maps/overview.json`, read by `components/lime/OverviewMap.tsx` (home + `/tours`; filters pass visible ids):
```ts
{ viewBox, layers /* as above, country-wide */, lines: { id, name, href, d, len }[], labels: { name, x, y, a?: "start"|"end"|"middle" }[] }
```
`src/generated/route-stats.json` (currently `{}`), read by `src/lib/trip.ts` for the server-rendered day legs (so distances are in the HTML without JavaScript):
```ts
Record<id, { days: Record<string /* day */, { mode, km?, time?, hours?, estimate?, loop? }[]>, profileDay?: number }>
```
Units: `mapkit.useUnits()` (localStorage `mm.units`, miles default, `mm:units` event keeps every map and leg line in sync).

## Phase 4: content, from the data audit

Source: `docs/source/supratravel-tours.json`: **26 entries = 25 tours + 1 excursion (QDRAK)**. **Every `new_price_usd = source_price_usd + 200` (26/26)**; range $409–$4,360. Never show source prices (the `presentation` dumps of VIMPMATLS and GRTOURCAR contain them), `source_ref`, Supratravel/Suprateam, their terms or staff.

One JSON per journey in `content/journeys/` (shape: `Journey` in `src/lib/journeys.ts`). Departure city sets the URL `/tours/<city>/<slug>`. Kinds: private, luxury, rail, foot, self-drive (QDRAK is a day trip: add it to excursions).

### Working names (provisional; the voice of the first three was shown at the checkpoint)
MERZOUGAEN04JOURS Two Nights in Erg Chebbi · TRNDESERT The Long Way East · RAKSKRZAT A Family Week in the Kasbah Valleys · MOROCO20JRS Twenty Days, the Whole of Morocco · LUXSRAK Marrakech and the Foothills · VIMPMATLS The Imperial Cities, Self-Drive · TATATLNTC The Anti-Atlas and the Saharan Coast, Self-Drive · TREKDRA Walking the Drâa Dunes · MERDSRT8J The Southern Pistes to Chegaga · SFNARGN Saffron, Argan and the Tizi n'Test · FNTSUDMRC The Southern Circle · GRTOURCAR The Grand Circuit, Self-Drive · VGTRNMRC By Rail to Tangier and Fes · LESPORTESDUDSERTTAZARINE The Tazzarine Walk · LXSATSKSBH Atlas to Atlantic · TRAVERSAGHRO The Saghro Traverse · RAK1001NIT Four Days in Marrakech · VIMP8JR The Imperial Cities and the Middle Atlas · VALLEROS The Valley of Roses on Foot · VALLBOUG The Happy Valley: Walks in Aït Bouguemez · RAKSUDMAROKKO3TAGEN Todra and the Dunes in Three Days · SUDMAROC07TAGEN A Week in the Deep South · VOYAGEAUTOURDEMARRAKESCH From the Medina to Mogador · QDRAK Half a Day by Quad in the Palmeraie · RANDOTHALA Coastal Walks and Thalasso, Essaouira · TDOUJDA Figuig and the Desert Line.
Approved-for-voice samples (intro + day 1 are on the checkpoint page): TDOUJDA, TRAVERSAGHRO, LXSATSKSBH. Featured on the home page by slug: `figuig-and-the-desert-line`, `atlas-to-atlantic`.

### Fixes to apply (all logged; report each)
- **Scraped dumps**: ignore `presentation` for VIMPMATLS and GRTOURCAR; write intros.
- **MERDSRT8J day 6** (German, copy of day 5): write M'Hamid → Zagora → Ouarzazate (Drâa palms, Agdz, Tinififft pass), 255 km.
- **VIMPMATLS day 7** "330 h": 228 km routed, about 4 h 45.
- **VOYAGEAUTOURDEMARRAKESCH** starts at day 2: add day 1 (arrival Marrakech, Les Jardins de la Médina or similar, no meals).
- **LUXSRAK**: labelled 14 days, 7 in itinerary, $4,360: show 7 days, flag (likely a missing week).
- **TDOUJDA**: departure Oujda (not Casablanca), ends Marrakech; its Fes guided visit matches no day.
- **Treks** (TREKDRA, LESPORTESDUDSERTTAZARINE, TRAVERSAGHRO, VALLEROS, VALLBOUG, RANDOTHALA): `drive` holds walking hours → foot legs with `hours`, never road km; move altitude/gain/loss out of `lodging` into `altitude`. VALLBOUG is hub-and-spoke: overnight = the Aït Bouguemez guesthouse, day walks are loops; its day 2 overnight is not Marrakech. TREKDRA walks with a camel caravan → mode foot (camel style is for rides).
- **Self-drive** (VIMPMATLS, TATATLNTC, GRTOURCAR): present honestly; remove "le bus nous emmène" / "accueil par notre guide" lines.
- **Rail**: TRNDESERT (Rabat–Fes 231 km [was 260], Fes–Oujda 330 kept, Oujda–Bouarfa 305 km [was 270]), VGTRNMRC (Casablanca–Rabat, Rabat–Tangier by Al Boraq, Tangier–Fes 305 kept, Fes–Casablanca), TDOUJDA (Oujda–Bouarfa 305). **MOROCO20JRS has no rail leg**; remove its Rabat–Oujda train and German-speaking guide inclusions. Confirm the desert train runs (flag).
- **Mixed languages**: ANREISE, MARRAKESCH ×5, TISCHKA PASSSTRASSE, "Paβ", "(Totenstadt)", "Vorsahara": all copy rewritten in English.
- **Named hotels/camps** (25 across 12 tours) → "[name] or similar". **Private names removed**: Christine Ferrari (5 tours), "chez Benali" (VALLBOUG), "Chez Ichou" (SUDMAROC07TAGEN).
- **Supplier terms**: remove "SUPRATEAM TRAVEL" assistance (TREKDRA, LESPORTES…), MOROCO20JRS T&C line; 23 entries list mandatory cancellation insurance → "Travel and cancellation insurance" under not included.
- **Guides**: 23 entries promise French-speaking guides (VALLBOUG German, MOROCO20JRS both) → copy says English-speaking (flag for client).
- **Inclusions with no matching day** (remove, flag): MOROCO20JRS cooking class, Anima garden, Essaouira wellness, Val d'Argan; TDOUJDA Fes visit; camel rides on VALLEROS, VALLBOUG, TRAVERSAGHRO; "luxury desert camp" on TREKDRA and LESPORTES…; VALLBOUG lists a mountain guide as *not* included (safety flag).
- **Meals**: "Aucun repas" every day on VIMPMATLS, GRTOURCAR, TDOUJDA days 3–8, SFNARGN days 3–6 → show as listed, flag; arrival-day breakfasts (TRAVERSAGHRO, TREKDRA, TDOUJDA) move to day 2.
- **Overnights**: MOROCO20JRS day 13 is M'Hamid (not Zagora); VALLEROS day 8 "MARRAKECH DEPART"; RAKSKRZAT day 6 and GRTOURCAR day 13 lodging blank (fill from the neighbouring night).
- **Other**: VIMP8JR day 1 duplicated paragraph; exclusion lists contain titles/categories (SFNARGN, LXSATSKSBH, QDRAK) and "POURBOIRE" duplicates; khettaras "built by slaves", "Solidaire" tags and "Hollywood of Africa" are not used; TRNDESERT is a group product in the source (presented as private, flag); QDRAK $277 under the +$200 rule (source $73–$147, flag); Ouzoud/Ourika day-trip distances are one way ("each way").
- **Desert pistes**: MERDSRT8J day 4 (≈230 km, source 397 fits no route) and day 5 (Chegaga → M'Hamid ≈55 km of piste, estimate), FNTSUDMRC day 3 piste: mode `track`, `estimate: true`.

### Distances (routed with each day's own via-points; `scripts/map/cache/road-check.json`)
103 road legs: 76 within 10% (source kept), 17 differ by more than 10%, 10 blanks filled. Corrected: TRNDESERT d6 391 (350) · RAKSKRZAT d4 44 (40) · MOROCO20JRS d8 204 (240) · LUXSRAK d4 41 (35), d5 169 (70) · GRTOURCAR d4 187 (150), d7 204 (240), d8 265 (365), d9 224 (200), d13 258 (300) · LXSATSKSBH d7 204 (240) · SUDMAROC07TAGEN d2 338 (300) · MERDSRT8J d4 ≈230 (397). Estimates to confirm (pick-up/camp points unnamed): TREKDRA d7 416 (351), LESPORTES… d2 360 (533), d7 359 (585). Source kept: LXSATSKSBH d14 48 km is to Agadir airport. Filled: MOROCO20JRS d7 191, MERDSRT8J d5 ≈55 piste, VALLEROS d2 314 / d7 311, VALLBOUG d2 251 / d7 251, SUDMAROC07TAGEN d4 397, VOYAGEAUTOUR… d4 41 / d5 187, TDOUJDA d3 218 return. Times: source time where its distance held; otherwise routed time rounded to 15 min, written "about".

### Overlaps with the existing catalogue (differentiate in copy)
RAKSUDMAROKKO3TAGEN ↔ 3 Days Desert Tour From Marrakech (sleeps in Tinghir, returns by Alnif) · MERZOUGAEN04JOURS ↔ 4 and 5 Days from Marrakech (two nights in the dunes) · SUDMAROC07TAGEN ↔ 5 and 6 Days from Marrakech (Telouet, Agdz return, Marrakech days) · MOROCO20JRS ↔ 15 Days Grand Tour and the Grand Traverse (adds Midelt, Zagora, M'Hamid, Safi, El Jadida) · GRTOURCAR ↔ 15 Days Grand Tour (self-drive) · RAK1001NIT ↔ Ourika day trip · LUXSRAK and VOYAGEAUTOURDEMARRAKESCH ↔ Agafay, Ouzoud, Ourika, Essaouira day trips · VIMP8JR ↔ VIMPMATLS (chauffeured vs self-drive). No overlap: rail journeys, TDOUJDA, the six walking tours, TATATLNTC, MERDSRT8J, SFNARGN, RANDOTHALA, QDRAK.

### Photographs
None of our own for Oujda, Bouarfa, Figuig, the desert train, the Anti-Atlas, Tata, Tafraoute, Sidi Ifni, Saghro, M'Goun, Aït Bouguemez, Agadir. Never borrow: show no photograph (the map panel and `Plate` already say so) and list what to shoot in the final report.

## Defaults for the open questions (the user did not answer; report each)
LUXSRAK shown as 7 days · English-speaking guides in copy · inclusions with no matching day removed · meals as listed (arrival-day breakfast moved to day 2) · miles first + km switch · TRNDESERT presented as private · QDRAK $277 · insurance "not included", never "mandatory".

## Phase 5 checklist
Lighthouse mobile 95/100/100/100 and LCP < 2 s (`scripts/audit/`); axe; reduced motion; 60 fps check; screenshots at 375/768/1440/1920 (`scripts/shots/lime.cjs`, run with `MSYS_NO_PATHCONV=1` in Git Bash, dev server on :3100); recordings of the key animations; review as the creative director, the skeptical traveller and the client; sitemap, JSON-LD, per-page OG; final report (before/after, scores, renamed tours with prices, every data fix and distance change, overlaps, improvisations, self-score).
