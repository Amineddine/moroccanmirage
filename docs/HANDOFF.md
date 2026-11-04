# Handoff — Concept A "Full Sun" rebuild

**Branch:** `redesign/full-sun` (local, not pushed). It starts from `7f0e03e`, the live site as deployed. The work-in-progress commit is `da9f4ec`.
**Archived concepts:** B and C are in `docs/concepts/` on `main` (`13b58ab`). By instruction, C must not influence this build.
**Run:** `npx next dev -p 3000` for iteration; `npm run build && npx next start` for anything you measure.

---

## 1. Where it stands

The identity, the chrome and 15 of the 17 page templates are rewritten in the Full Sun system, and the whole project type-checks clean.

**Verified on screen:** only the homepage, at 1440px and 375px.

**Not yet reviewed:** everything else is written but has had no screenshot review, no Lighthouse and no axe run.

**Not rebuilt yet:** the journal (index and article) and the 404 still use the old components. They will render unstyled, because the old CSS is gone.

## 2. Targets from the original brief (non-negotiable)

- **Lighthouse mobile:** Performance ≥ 95, Accessibility 100, Best Practices 100, SEO 100. LCP < 2 s on 4G.
- **Motion:** 60 fps on a mid-range Android with CPU throttling, using GPU-friendly transforms only.
- **Accessibility:** WCAG AA, full keyboard support, `prefers-reduced-motion` respected with a fallback that still looks good.
- **No italics anywhere.** No italic font files; `font-style: normal` and `font-synthesis: none` are enforced globally.
- **Photography:** only real photos from `/public`. No stock, no AI-generated images, no hotlinks.
- **Business facts:** contact details and business facts unchanged. **No invented reviews, awards, press, ratings or statistics.**
- **No regressions:** every URL, route, form, piece of content, `/customize` logic, journal post and SEO element keeps working.
- **Booking paths:** WhatsApp, `/customize` and the quote form are one tap away on every page.
- **SEO intact or better:** metadata, sitemap, JSON-LD (TravelAgency, TouristTrip, FAQPage, BreadcrumbList, Article).
- **Final delivery:**
  - before/after screenshots;
  - final Lighthouse and axe results;
  - a changelog grouped by impact;
  - a list of everything improvised or assumed;
  - an honest self-score out of 10.

**Baseline, before the rebuild** (`scripts/audit/baseline-*.json`):

| Measure | Value |
|---|---|
| Lighthouse mobile performance | 51–83 (the live homepage scored 56) |
| LCP | 3.3–5.3 s |
| TBT | 286–2,066 ms |
| CLS | 0 |
| axe | 30 nodes at 1440px, 42 at 375px |
| Old page transition | 1.6–1.8 s per click |

---

## 3. Concept A design decisions

**Idea.** "Morocco at noon: hard light, painted colour, nothing whispered." Signs, not pages: one giant word per screen, photographs cut hard, facts on boards.

**Fonts.** Both are OFL, self-hosted Latin subsets loaded through `next/font/local` (`src/app/fonts.ts`), upright only, with licences in `src/fonts/LICENSES.md`.

- **Big Shoulders Display 900** (`--font-display`): capitals only, leading 0.86, for signs.
- **Schibsted Grotesk, variable 400–800** (`--font-text`): everything people read and press. Body text is 17px, or 18px from 900px up. Labels are 13px minimum, 700 weight, uppercase.

**Palette** (tokens in `globals.css :root`):

| Token | Hex | Rules |
|---|---|---|
| White | `#FFFFFF` | Ground |
| Carbon | `#0D0D0D` | Text and boards; 19.4:1 on White |
| Ink-2 | `#444444` | Secondary text; 9.7:1 on White |
| Cobalt | `#1F3FD1` | White text on it (7.8:1); never Carbon text |
| Saffron | `#FFB30F` | Carbon text on it (10.8:1); **never white text** |
| Mint | `#00A86B` | Carbon text (6.3:1); WhatsApp and success only |

**Signs** (`.sign`, `components/fs/Sign.tsx`):
- Big Shoulders 900 with a hard drop shade.
- The shade is a `::after` copy of the text (`content: attr(data-shade) / ""`, so assistive tech skips it), moved by `transform: translate(var(--sun-dx), var(--sun-dy))`.
- `--shade` sets its colour per field: Cobalt on white or saffron, Carbon on cobalt.

**Layout.**
- Full-width colour fields (`.field`, `--saffron`, `--cobalt`, `--carbon`), at most one colour field per screen.
- 3px Carbon rules instead of hairlines. No rounded corners, gradients or blur.
- Every inner page opens with `PageHead`: breadcrumbs, then a label and sign inside the H1, then the photo or plate (above the fold on phones), then the board and the booking buttons.

**Motion rules ("hard light").** Tokens: `--ease-snap` = cubic-bezier(.2,0,0,1), `--ease-roll` = cubic-bezier(.7,0,.2,1), `--t-snap` 180ms, `--t-roll` 420ms.

1. Nothing is hidden waiting for JavaScript; LCP content paints from HTML.
2. Entrances are CSS scroll-driven animations (`@supports (animation-timeline: view())`): `.roll` (clip roll), `.rise` (photos rise into their slot), `.snap` (the shade snaps out). Where unsupported, nothing animates and the content is already there.
3. Only transform, opacity and clip are animated. No filters, no layout properties.
4. Page change: one saffron band (38vw) rolls across after the new route has rendered (`RouteEffects.tsx`). It never holds a click.
5. Reduced motion: every duration is 1ms, the band is off, and hover lifts are off.

**Live-sun logic** (`components/site/SunScript.tsx`, mirroring `lib/sun.ts`). An inline script in `<head>` runs before first paint:

- **Inputs.** Low-precision solar position for Marrakech (31.63, −7.99). Morocco's UTC offset comes from `Intl` (`Africa/Casablanca`), which covers the UTC+0 Ramadan switch.
- **Day mode.** Sets `html[data-sun]`: day if the sun is ≥ 8°, gold if ≥ 0°, blue if ≥ −6°, otherwise night.
- **Shade direction and length.** The letters are treated as raised on a south-facing wall: `dx = 0.05·tan(az)`, `dy = 0.05·tan(alt)/|cos az|`, capped at 0.16em.
  - If the sun is behind the wall or down, the shade falls back to `0.03em, 0.04em` and `--sun-on` is 0.
- **Live text.** Fills `[data-live]` slots:
  - `line`: the hero sentence, with time, sun height, light left and sunset;
  - `clock`: the current time in Morocco;
  - `sunset`: tonight's sunset at the coordinates in `data-at="lat,lon"`.
- **Refresh.** Repaints every 60s, and after client navigations through `window.__sun.paint()`.

**Signature moment — "Live sun."**
- The homepage word "MOROCCO" casts its shade at the real sun angle, and the hero ground changes with the day: white at noon, saffron at golden hour, cobalt at blue hour, carbon with saffron "neon" type at night.
- Scrolling through the hero (`[data-sun-hero]`) time-lapses the light toward the next sunset, or toward sunrise at night. This is off under reduced motion.
- Every sign on the site shares the same shade angle.
- Places without a real photograph get a **plate**: a painted sign with the name, coordinates, a plain-English fact and tonight's live sunset.

**Fact used in copy (verified 2026-11-03).** The Grand Traverse's dune night, 6 April 2027, is a new moon (23:51 UTC; 00:51 Morocco time on 7 April). Sources: Star Walk and LPL Catalina moon phases.

---

## 4. File and component structure

```
src/app/
  layout.tsx            fonts, SunScript in <head>, Nav, <main id="main">, Footer, Book, RouteEffects,
                        the single site-wide TravelAgency JSON-LD (@id /#agency, founder Omar Elberkaoui)
  fonts.ts              next/font/local definitions
  globals.css           the entire Full Sun system (tokens → base → type → buttons → chrome → components → motion)
  page.tsx              homepage
  tours/page.tsx        static; filters are client-side (TourFilter) but keep ?len= &from= &region= URLs
  tours/[city], tours/[city]/[tourId], tours/the-grand-traverse
  places/, places/[id], excursions/, excursions/[id], customize/, contact/, about/, privacy/, terms/
  journal/, journal/[slug], not-found.tsx      ← NOT rebuilt yet (old components)
src/components/fs/      Full Sun primitives
  Sign.tsx              the sign (h1–h3/p/span + data-shade)
  Btn.tsx               Btn, WhatsApp (prefilled text), Go (link with arrow), Arrow
  Media.tsx             PhotoBox (real photo, cut hard), Plate (no-photo sign)
  Blocks.tsx            JsonLd, Crumbs (+BreadcrumbList), Board, RouteLine, Faq (+FAQPage), TripRow/TripList,
                        Card, Words (glossary), Steps, Promises
  PageHead.tsx          inner-page head
  TourFilter.tsx        client filters for /tours
  Planner.tsx           /customize (client): autosave, URL prefill, share link, WhatsApp fallback
  ContactForm.tsx       /contact (client): ?trip= prefill, WhatsApp fallback
  MarketTabs.tsx        US/UK/AU tabs, WAI-ARIA keyboard pattern
src/components/site/    Nav (modal menu: focus trap, inert), Book (phone bar), Footer, SunScript, RouteEffects
src/lib/                photos.ts (real-photo registry), sun.ts, contact.ts (whatsapp(), quoteHref()), rows.ts
src/data/               unchanged catalogue data, plus names.ts (sign names per trip), faq.ts (moved),
                        photo-sizes.ts (generated)
public/photos/          117 web derivatives of the client's photos (scripts/derive-photos.mjs)
scripts/audit/          capture, Lighthouse, axe, SEO and timing scripts, plus baseline results
```

**Old system, still on disk, to delete once journal and 404 are rebuilt:**
- `src/components/{plane,route,home,motion,plain,tours,nav,contact,customize}/`
- `public/fonts/archivo-*.woff2`

---

## 5. Verified vs only written

| Area | Status |
|---|---|
| Type-check, whole project (`tsc --noEmit`) | **Verified** (clean) |
| Homepage at 1440 and 375 | **Verified visually.** No horizontal overflow, no console errors. Fixed: airport sign size, plate kicker, card columns, field spacing. Hero shown in night mode only. |
| Ignore rules for camera originals (`.gitignore`, `.vercelignore`) | **Verified** (`git check-ignore`, untracked count 0) |
| Every other page, the planner, the contact form, the menu, the booking bar | Written only |
| Day, gold and blue hero modes; the scroll time-lapse | Written only |
| Production build | **Not run** since the rebuild |
| Lighthouse, axe, keyboard pass, reduced-motion pass, CPU-throttled fps | **Not run** |
| ESLint | No config exists in the project, so `next lint` only offers setup. tsc is the gate. |

---

## 6. Remaining work, in order

1. **Journal index and article.** Rebuild with `PageHead`, `Board` and `.article`.
   - Swap the two Odyssey scene PNGs (unknown provenance) for `/photos/aitbenhaddou.jpg` and `/photos/essaouira-2.jpg`. The captions stay true.
   - Keep the Universal key art with its credit; its licence is flagged.
   - Keep the `Article` and `Blog` JSON-LD and add breadcrumbs.
2. **404** (`not-found.tsx`). A "no through road" sign (`.lost__sign` exists in the CSS), the live clock, the four airports and all three booking paths.
3. **Delete** the old components and unused assets once grep shows no references:
   - `/public/generated` (AI images);
   - the 10 place PNGs: `dades`, `erg-chebbi`, `todra`, `ziz`, `tichka`, `ouarzazate`, `skoura`, `azrou-cedars`, `rabat`, `volubilis` (`.png`);
   - `plan-your-own-route.jpg`;
   - the Archivo fonts;
   - the dead data: `TESTIMONIALS` and the `SERVICES`/`STATS` exports in `site.ts`, and every tour's `reviews` field. These are fabricated and never rendered.

   Check the sitemap and `places.ts` image fields: places still point at the PNGs in their data. The registry ignores them, but any metadata or OG code that reads `place.image` must not.
4. **`next.config.ts`.** Add `images: { formats: ["image/avif", "image/webp"] }` and tune `deviceSizes`.
5. **Production build** (`npm run build`). Fix anything it reports.
6. **Visual pass.** `scripts/audit/shoot-all.mjs` (every template at 375, 768, 1440 and 1920) and `snap.mjs` (quick full-page). Critique each page against the audit and redo anything average. Specific risks:
   - the hero word size `27.2cqw` (tuned by eye), including fallback-font overflow before the swap;
   - long sign names on tour pages (`sign--long`);
   - day lists with and without photos;
   - the planner on phones;
   - the contact form above the fold at 1440px;
   - the menu overlay;
   - the booking bar covering content at the page foot;
   - the plate text at small card sizes;
   - all four hero sun modes (temporarily force `html[data-sun]` in DevTools).
7. **Accessibility.**
   - `scripts/audit/axe.mjs`, which needs `axe-core`: `npm i -D axe-core` and fix the import path.
   - Keyboard: menu trap and Escape, tabs with arrow keys, the planner, filters, `details`, and focus moving to the H1 after navigation.
   - Contrast of every pairing, including text on photos (there is none by design).
   - Reduced motion.
8. **Performance.**
   - `scripts/audit/lh-run.sh` (needs `lighthouse`), on a production build, until every key page reaches 95/100/100/100.
   - Record a Chrome trace with 4× CPU throttling while scrolling the homepage and using the planner, and confirm 60 fps.
   - Watch `<head>` script cost, image `sizes`, and the client JS of Nav, Book and RouteEffects.
9. **SEO.**
   - Per-page Open Graph images: `opengraph-image.tsx` in the sign style. The root layout currently has **no default OG image**, because the generated one was removed.
   - `scripts/audit/seo.mjs`: every description ≤ 160 characters, one H1 per page, canonicals, JSON-LD types per template, BreadcrumbList on inner pages, sitemap unchanged.
10. **Micro-details.**
    - Scroll restoration with the band.
    - Prefetch behaviour.
    - Widows, using `text-wrap` already set.
    - Loading, empty and error states.
    - Favicon and touch icons: these exist in `public/favicons`; check they come from the new logo.
11. **Final delivery** (§2).
    - Before screenshots are in `scripts/shots/before/` (gitignored); capture the after set to match.
    - Lighthouse and axe results set against the baseline.
    - A changelog grouped by impact.
    - The improvisations list (§8).
    - A self-score.

---

## 7. Known issues and shortcuts

- **Journal and 404 render unstyled** until rebuilt (old classes are gone).
- **`/tours` without JavaScript** shows all 23 rows, and the filter chips do nothing. Before, filters were server links. This was traded for a static page whose metadata sits in `<head>`: the old dynamic page streamed its description into the body, which cost SEO 92.
- **Duplicated maths.** The sun calculation exists twice: `lib/sun.ts` and the inline string in `SunScript.tsx`. Keep them in step.
- **Shade text on older browsers.** It is hidden from assistive tech with `content: … / ""`. Browsers without alt-text support for `content` (Safari before 17.4) may read sign text twice. Consider an `aria-hidden` span instead if that matters.
- **Planner side panel styling.** It uses `.board`, so `.board > div` styling also hits the button row (it adds a border). Check visually.
- **Planner progress ARIA.** The progress bar uses `role="list"` on a div of buttons with `role="listitem"`. Verify with axe; a plain `<ol>` of buttons may be cleaner.
- **Expired offer date.** The Grand Traverse JSON-LD keeps `validThrough: 2026-08-31` and the page keeps "valid before August 31, 2026", exactly as given. They are expired, and the client must supply a new date.
- **Homepage hero photo.** It is now `/photos/b-31.jpg`, a camel caravan from the client's own shoot, replacing the pitched Royal Palace doors (whose stock or licence status is unknown). This is the strongest authentic image for the product.
- **Photos left out on purpose:**
  - two palace courtyards (`7r502043`, `7r502058`, location not certain);
  - the city drone shot;
  - the 4×4 in a gorge (`img-4024`, possibly Todra but not confirmed);
  - the quad and buggy shots (not listed as an included activity);
  - the souk and spice shots (location unknown);
  - the Ahouach dancers and the hands in the sand (people).

  They can be added once the client confirms where they were taken.
- **Kasbah-road photos.** Four kasbah and oasis photos are attached to a pseudo-place, `kasbah-road`. They are used only as day pictures for Dades, Skoura, Ouarzazate and Todra days, and their captions never name a place.
- **No dark-mode variant.** Full Sun's "night" exists only in the homepage hero.
- The hung background command from the earlier session was harmless (a stray `python -` reading stdin).

## 8. To confirm with the client (improvised or assumed)

- Sign names for all 22 trips (`src/data/names.ts`).
- The founder named on the About page and in JSON-LD: "Omar Elberkaoui founded Moroccan Mirage in Marrakech in 2018" (from the brief).
- The nav logo: a crop of the monogram with the name set in type beside it, a secondary lockup. The full logo appears on a white plate in the footer.
- Whether Omar answers WhatsApp personally. Some copy says "WhatsApp Omar"; the About page uses "Hello Omar".
- A new validity date for the Grand Traverse price.
- Places with no real photo show plates. The 10 generated images are no longer used.
- Licence and provenance:
  - the Universal key art in the journal;
  - the original library photos that look like stock;
  - `Excursions And activities.jpg`, `plan-your-own-route.jpg`, and the Odyssey scene PNGs.
- Grand Traverse items marked `⚠︎ VERIFY` in `src/data/grand-traverse.ts` (drive distances, two property names).
- The camera originals stay local, and only the `public/photos/` derivatives ship.

## 9. References

- **Audit and three-concept report:** https://claude.ai/artifact/2HJJpvAQ6eXUQJVzSjxVob
- **Before screenshots:** `scripts/shots/before/` (68 full-page captures and folds, gitignored)
- **Audit scripts and baselines:** `scripts/audit/`. The scripts import Playwright and sharp from this repo's `node_modules`; Lighthouse and axe-core must be installed (they ran from a temporary folder before).
