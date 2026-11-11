# Haute gamme rebuild: Direction II "Lime" (chosen 2026-11-11)

Checkpoint: https://claude.ai/artifact/EJSy8ujrt3PmsVoK7HkV7h · branch `redesign/haute` (never push/deploy without asking).

## Defaults for the open questions (user did not answer; report each in the final report)
LUXSRAK shown as 7 days · English-speaking guides in copy · inclusions with no matching day removed ·
meals as listed (arrival-day breakfast moved to day 2) · miles first + km switch (localStorage `mm.units`) ·
TRNDESERT presented as private with driver/guide (flag) · QDRAK $277 · insurance "not included", not "mandatory".

## Phases (commit after each; screenshots 375/768/1440/1920; recordings; 3-voice review)
1. Foundations — fonts (Ysabeau/Ysabeau Office), globals.css Lime tokens + motion, chrome (lime/Nav, Chrome, Motion, Ui), layout.
2. Templates — home, tours index (+filters ?len ?from ?region ?kind), city, tour detail (existing+journeys via one view model),
   grand traverse, excursions (+detail), places (+detail), customize (Planner logic kept, arrival moment), contact, journal (+Odyssey), about, privacy, terms, 404, OG cards.
3. Map system — scripts/map/* (from scratchpad geo/: build-base, gazetteer, OSRM cache, rail graph, DEM profiles) → public/maps/<id>.json + overview.json;
   components JourneyMap (sticky, ink-draw, units, pins/panel, profile), OverviewMap (filter redraw).
4. Content — content/journeys/*.json for 25 tours + QDRAK excursion (names/intros/days in English, legs with verified km), photos by context.
5. Polish — Lighthouse (95/100/100/100), axe, reduced motion, final report.

Scratchpad with geo pipeline + audit data: see session scratchpad `geo/` (road-check.json, osrm-cache.json, rail-legs.json, gazetteer.mjs, base.json).
