# Content import log (Phase 4)

Every change made to the supplier data while importing it into `content/journeys/`. The supplier file is `docs/source/supratravel-tours.json` (untracked). Rules applied to every journey, so not repeated below:

- **Name**: new English name; the source name is never shown. **Copy**: written new in English from the itinerary's facts; source wording, French and German are not reused.
- **Price**: `new_price_usd`; checked `= source_price_usd + 200` for all 26 entries (26/26). Source prices never shown.
- **Supplier**: no mention of Supratravel or Suprateam, its staff, terms or assistance line.
- **Named hotels and camps** shown as "[name] or similar". **Private names** of people removed.
- **Guides**: the source promises French- (or German-) speaking guides; the copy says English-speaking. *Flag for the client.*
- **Insurance**: "mandatory cancellation insurance" → "Travel and cancellation insurance" under not included, never "mandatory".
- **Not included** always lists international flights, travel insurance and tips (user decision, session 2); duplicate "POURBOIRE" lines merged; titles or categories found in exclusion lists dropped.
- **Meals** shown as listed; a breakfast listed on an arrival day moves to day 2 (it cannot be served before you arrive).
- **Distances**: the source figure is kept where the route (OSRM, through the day's own via-points) is within 10%; otherwise the routed figure replaces it and the time becomes "about" the routed time, rounded to 15 minutes. Walks are in hours, never road kilometres. Every leg is in `docs/haute/distances.md`.
- **Phrases not used**: khettaras "built by slaves", "Solidaire" tags, "Hollywood of Africa".
- **Photographs**: only our own, of places on the route. Where we have none (the Drâa beyond M'Hamid, the east, Saghro, M'Goun, Aït Bouguemez, the Anti-Atlas and the Saharan coast), the journey has no hero photograph; its card shows its route instead.

## By journey

### Figuig and the Desert Line (TDOUJDA), $1,523
- Departure Oujda (source said Casablanca); ends Marrakech.
- Rail Oujda–Bouarfa 305 km measured along the track (source 270).
- Day 3 blank distance filled: Bouarfa–Figuig 109 km each way, about 1 h 45; walk "about 2 h" from the source.
- "Guided visit in Marrakech and Fes": no day is in Fes; Fes removed. *Flag.*
- Meals: arrival-day breakfast moved to day 2 (already full board); days 3–8 "no meals" shown as listed. *Flag: room only?*
- The desert train: *flag, confirm it runs on the dates sold.*

### Todra and the Dunes in Three Days (RAKSUDMAROKKO3TAGEN), $409
- Hotel Taborihte and Bivouac Erg Znigui shown "or similar".
- "Half-day guided visit of Marrakech" listed as not included, with no Marrakech day: dropped.
- Distances within 10%: 362, 200, 555 km kept.
- Overlap: our To the Dunes and Back (3 days); this one sleeps at the Todra and returns by Alnif (said in copy).

### Two Nights in Erg Chebbi (MERZOUGAEN04JOURS), $685
- "Paβ" and the German day-1 spelling rewritten. Distances 363, 196, 564 km kept.
- Day 3 has no route: "with local nomads" plus the included "4×4 at Merzouga" written as the day's outing.
- Overlap: our four- and five-day journeys (one desert night); this has two (said in copy).

### A Week in the Deep South (SUDMAROC07TAGEN), $1,266
- "Chez Ichou" (a private name) → "a family guesthouse in the Dadès valley". Riad Nür and Ksar Lamane "or similar".
- "MARRAKESCH", "TISCHKA PASSSTRASSE" rewritten.
- Telouet is described on day 2 and day 5; kept on day 5, whose road goes through it.
- Day 2: 335 km routed, source 300 (+12%): corrected, about 6 h 45. Day 3: 277 km routed, source 308 (−10.1%): corrected, about 5 h 15. Day 4 blank: 397 km, about 8 h. Day 5 190 km kept.
- "Babel" dropped from the films shot at Aït Ben Haddou (it was filmed elsewhere in Morocco).
- Day 7 "no meals" shown as listed.

### Four Days in Marrakech (RAK1001NIT), $778
- "Christine Ferrari" (the saffron garden's owner) removed.
- Ourika 42 km is one way: shown "each way".
- Hammam, massage and cooking class: optional, not included (as the source).

### Walking the Drâa Dunes (TREKDRA), $1,120
- Kind: on foot, with a camel caravan (mode foot; camels carry the camp).
- The source's "drive" holds walking hours: shown as hours on foot.
- Arrival-day breakfast moved to day 2 (full board).
- "Nights in a luxury desert camp" (no such night; the trek sleeps in tents): removed. *Flag.*
- "Assistance throughout by SUPRATEAM TRAVEL": removed.
- Ras Nkhal, the Aït Ounir erg and Erg Bouguern are not in OpenStreetMap; placed by the day's walk and marked approximate on the map. (The only Aït Ounir in OSM is a village near M'semrir, far north: not this one.)
- Day 7: the 4×4 from the last camp is drawn as a desert track without a distance; the road from Zagora to Marrakech is 351 km as the source (routed 349). The source 351 cannot be from the camp (the plan's 416 km from Tagounite was an estimate of that).
- No photographs of our own of the Drâa beyond M'Hamid: no hero.

### The Tazzarine Walk (LESPORTESDUDSERTTAZARINE), $997
- Trek: walking hours, never road km; altitudes moved to the day's walking figures. "Luxury desert camp" and SUPRATEAM assistance removed. *Flag.*
- Day 2: source 533 km to Tamsahlte; Marrakech–Tazzarine routes at 360 km: corrected (about 6 h 45). Day 7: source 585; routed 359 from Tazzarine: corrected.
- Only Foum Tizza is in OSM; the other camps are placed round Tazzarine by the walking hours and marked approximate. The source's "Ajmou plateau" (OSM: near N'Kob, 50 km west) cannot be a day's walk from Foum Tizza: geography inconsistent in the source. *Flag.*

### The Saghro Traverse (TRAVERSAGHRO), $799 (approved voice sample)
- Walking figures moved into each day's "On foot" line. Camel ride (no camel in a mule trek) removed. *Flag.* Arrival-day breakfast moved to day 2.
- Tikdit, Assaka, Igli and Almou n'Ouarg not in OSM: approximate pins. Transfers to and from the trail (no source figure) routed.

### The Valley of Roses on Foot (VALLEROS), $621
- Day 2 and day 7 blank distances filled: 314 and 311 km. Day 6 walking time: source says both 4 h and 5 h; 4 h shown (the figure in the day's data). Day 8 "MARRAKECH DEPART" overnight dropped. Camel ride removed. *Flag.* Riad Aquarelle "or similar". "Highest road pass in Morocco" (Tichka) not used.

### The Happy Valley (VALLBOUG), $813
- Hub-and-spoke: five nights in one guesthouse in Agouti, Aït Bouguemez; the source's day-2 overnight "Marrakech" corrected. "Chez Benali" (a private name) removed. Day 2 and 7 filled: 251 km each.
- A qualified mountain guide is listed as *not included*: kept, with a note to ask us. *Safety flag for the client.* German-speaking guide → English. Camel ride removed. *Flag.*

### Coastal Walks and Thalasso, Essaouira (RANDOTHALA), $1,185
- Sidi M'Barek and Ida Ougourd placed from the source's distances (approximate). Wednesday-market condition kept. Unrelated "guided visit of Marrakech" exclusion dropped.

### The Long Way East (TRNDESERT), $2,738
- A group departure in the source, presented as private. *Flag.* Rail Rabat–Fes 231 km (source 260), Fes–Oujda 330 kept (track 353, +7%), Oujda–Bouarfa 305 (source 270). Day 6 road 391 km (source 350, +12%): corrected, about 6 h 15. "Bivouac Deluxe" → luxury tented camp. Desert train: *flag, confirm it runs.*

### By Rail to Tangier and Fes (VGTRNMRC), $1,267
- Rail figures within 10% kept (Rabat–Tangier 250, track 233; Tangier–Fes 305, track 308 after bridging). Optional day to Moulay Idriss and Volubilis kept as optional, not included.

### Twenty Days, the Whole of Morocco (MOROCO20JRS), $4,126
- Day 8 Fes–Midelt 204 km (source 240). Day 7 blank filled 191 km. Day 13 overnight M'Hamid (source said Zagora). Removed, no matching day: Rabat–Oujda train, German-speaking guide, cooking class, Anima garden, Essaouira wellness, Val d'Argan visit, T&C line. *Flag.* Azawad camp "or similar". Essaouira listed by UNESCO in 2001 (the source says 2004 elsewhere).

### Marrakech and the Foothills (LUXSRAK), $4,360
- Labelled 14 days, 7 in the itinerary: shown as 7 days at the source price. *Flag: likely a missing week.* Day 4 41 km (source 35, +16%), day 5 169 km (source 70): corrected. Ouzoud 160 km each way. La Sultana, Inara Camp, Kasbah Tamadot "or similar". Tinmel mosque: damaged in the September 2023 earthquake, under restoration; copy says so. *Flag.*

### The Imperial Cities and the Middle Atlas (VIMP8JR), $1,683
- Day 1 duplicated paragraph dropped. Distances within 10%.

### The Imperial Cities, Self-Drive (VIMPMATLS), $972
- Scraped presentation ignored. Day 7 "330 h": 228 km routed, about 4 h 45. "No meals" every day shown as listed (room only). *Flag.* Fuel and tolls not included (the source excludes the vehicle-and-fuel option). *Flag.*

### The Anti-Atlas and the Saharan Coast, Self-Drive (TATATLNTC), $919
- "Welcomed by our guide" lines rewritten for self-drive. Dar Infiane, Fort Bou-Jerif "or similar". Legzira: one of its two arches fell in 2016. Fort Bou-Jerif is reached by a short unpaved track.

### The Southern Pistes to Chegaga (MERDSRT8J), $1,346
- Day 4: source 397 km fits no route; road Tata–Foum Zguid routed, then about 90 km of desert track (estimate). Day 5 Chegaga–M'Hamid about 55 km of track (blank in source). Day 6 was a German copy of day 5: written new (M'Hamid–Zagora–Agdz–Tinififft–Ouarzazate, 255 km). Chegaga camp "or similar".

### Saffron, Argan and the Tizi n'Test (SFNARGN), $1,019
- Days 3–6 "no meals" shown as listed. *Flag.* Category words in the exclusion list dropped. Christine Ferrari not named.

### The Southern Circle (FNTSUDMRC), $1,407
- Day 3 includes a mountain track from the M'Goun valley to the Dadès (source 240 km kept; routed 240). Bivouac Azawad "or similar".

### A Family Week in the Kasbah Valleys (RAKSKRZAT), $1,435
- "ANREISE" rewritten. Day 4 Skoura–Ouarzazate 44 km (source 40, +11%). Day 6 lodging blank → Ouarzazate. Day 6 Fint is reached by track (45 km round, source kept). Babel dropped from the Aït Ben Haddou films.

### From the Medina to Mogador (VOYAGEAUTOURDEMARRAKESCH), $3,535
- Started at day 2: day 1 (arrival, Les Jardins de la Médina or similar, no meals) added. Days 3–5 blank distances routed. Inara Camp, Madada Mogador "or similar". Essaouira UNESCO year 2001 (source 2004).

### Atlas to Atlantic (LXSATSKSBH), $4,205 (approved voice sample)
- Nine named houses "or similar". Christine Ferrari not named. Day 7 Fes–Midelt 204 km (source 240). Day 14 Taghazout–Agadir airport 57 km routed (source 48, +19%): corrected, about 1 h 15.

### The Grand Circuit, Self-Drive (GRTOURCAR), $1,840
- Scraped presentation ignored. Self-drive: "the bus takes us" removed. Corrected: day 4 187 (150), day 7 204 (240), day 8 265 (365), day 9 224 (200), day 13 258 (300). Day 13 lodging blank → Essaouira. "No meals" shown as listed. *Flag.* Sahara Sunny camp "or similar".

### Half a Day by Quad in the Palmeraie (QDRAK), $277
- Added as a day trip (`quad-palmeraie`). Price $277 under the +$200 rule (source $77). *Flag: the rule makes a half-day very dear.* Exclusion list held titles and categories ("Quad dans la Palmeraie", "Attractions et activités", "1 Jour"): dropped. Photographs: our own quads photo (place not recorded, so the caption names none).
