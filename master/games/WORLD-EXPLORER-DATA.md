# World Explorer — 195-entry review edition

## Coverage and source snapshots

This is a practice catalogue, not a sovereign-state recognition policy. It includes the 193 UN Member States and the two UN non-member observer States (Holy See and State of Palestine), using the UN's educational roster. It excludes other territories and dependencies from the answer roster; these may still appear as geographic context on maps. This does not resolve questions of sovereignty, national identity or disputed boundaries.

- [UN Member States](https://www.un.org/en/about-us/member-states) and [UNGEGN country dashboard](https://ungegn.un.org/dashboard/countries/index): all eight dashboard pages, 193 checked member entries; [UN non-member States](https://www.un.org/en/about-us/non-member-states) independently identifies the two observers.
- [UNSD M49](https://unstats.un.org/unsd/methodology/m49/overview/): official English names, statistical codes and ISO crosswalk. The member dashboard's missing Serbia alpha-2 and erroneous Montenegro alpha-2 were corrected via M49 and WUP. Six broad practice regions split Americas into North/South; this is a statistical/geographic grouping rather than a universal definition of continents.
- [World Urbanization Prospects 2025, File 20](https://population.un.org/wup/assets/Download/Cities/WUP2025-F20-DEGURBA-Capital_Cities.xlsx): factual capital names and designated roles, 210 unique city/role rows for all 195 roster entries, including alternative/partial roles. Attribution: United Nations, Department of Economic and Social Affairs, Population Division (2025). World Urbanization Prospects: The 2025 Revision, Online Edition. The downloaded workbook expressly releases its data under [CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/). Derived factual extracts are recorded in capital-source.tsv; teaching wording and selected expected answers are project adaptations, not UN-endorsed questions. Older [UN capital CSV](https://data.un.org/_Docs/SYB/CSV/SYB61_253_Population%20Growth%20Rates%20in%20Urban%20areas%20and%20Capital%20cities.csv) was used as a spelling cross-check.
- country-source.tsv is the curated gameplay table: 195 unique country codes, original 87 IDs and entry ordering preserved, 108 added. English labels vary from exact official names where conventional short names are clearer. Nauru's official change of name to Naoero (26 June 2026) is represented with the historical name in parentheses; ISO identifiers remain as in M49.
- capital-notes.json documents 30 role-specific and dated facts with sources. Equatorial Guinea's January 2026 legal capital change to Ciudad de la Paz overrides the older Malabo entry; the relocation is ongoing. Indonesia retains Jakarta pending legally effective transfer. Naoero has no official capital, and the question asks about the government seat in Yaren. Several questions distinguish seats from constitutional or executive capitals (Bolivia, Netherlands, South Africa, Eswatini, Sri Lanka, Malaysia, Holy See, etc.). Jerusalem positions are attributed and expressly do not decide sovereignty. Conflicting Israel/Palestine choices are excluded where necessary; all 195 selected capital answers are unique in the question pool. Where a capital repeats the country name, the country clue instead tests actual geographical relationships (9 entries), rather than giving away the answer.

## Flags and maps

195 local standardised 4:3 SVGs from [flag-icons pinned commit 800b69b1fdc022f14592d15ee4335d1db3b0f723](https://github.com/lipis/flag-icons/tree/800b69b1fdc022f14592d15ee4335d1db3b0f723), MIT license retained with assets. [UN flags roster](https://www.un.org/en/model-united-nations/un-glance) provides roster context, not a claim that the third-party artwork is each government's official reproduction. The original 87 asset bytes are unchanged. Chad/Romania, Indonesia/Monaco and Netherlands/Luxembourg are excluded from each other's distractor sets because standardized images can be visually confusable.

Natural Earth public domain country geometry from pinned [vector commit ca96624a56bd078437bca8184e78163e5039ad19](https://github.com/nvkelso/natural-earth-vector/tree/ca96624a56bd078437bca8184e78163e5039ad19/geojson); [1:110m data](https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-countries/), supplemented with [1:50m data](https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-0-countries-2/) and [terms of use](https://www.naturalearthdata.com/about/terms-of-use/). The 165 readable shapes use a regional crop based on the largest main land ring; 30 other microstates/island states instead have a representative mapped interior land marker drawn from the 50m source and an approximate coordinate grid. The point is not a capital, official geographic centre or entire territorial extent. Longitude wrapping helps Pacific island questions. Thus 195/195 have a usable geographic exercise across two modes, never a blank polygon quiz. Small-scale simplified geometry is incomplete and uses de facto boundaries; the game does not adjudicate borders. Flags, maps and markers are visual tasks: text-only players can use Capitals or Country clues.

## Subdivisions

238 named entries replace the 43-entry practice set, with complete named sets where identified: USA 50 states plus DC; Canada 10 provinces and three territories; Germany 16 federal states; Japan 47 prefectures; Ireland 26 historic geographic counties (not present-day local authority areas); UK four constituent countries; France 13 metropolitan and five overseas regions; Philippines 18 current regions plus two sample provinces; Australia six states, two principal territories and four ASGS other territories (not a list of every external territory); South Africa nine provinces; plus 22 retained selected examples from elsewhere. See subdivision-data.js for source links and precise administrative type per entry. The exercise asks which sovereign state contains a named area, not to draw boundaries or verify complete world subdivision mastery. There is no claim of worldwide exhaustive subdivision coverage.

## Reproducibility

Input snapshot SHA-256:

| Input | SHA-256 |
|---|---|
| UN WUP2025 F20 XLSX | cf2f934b51412f12cb7c3ac58b211ceef4204b68460b4c691ca829c4caada3a5 |
| UNSD M49 HTML | b9048114f6e7f2abda83bf03d4263c9d7cd1bd7230e3d0461025ee7839a7a1fb |
| UN capital 2018 CSV | 24398bd24326d78aa0c1e4b5334f0a9bc1818372be1c865cdb8a646d3bef09be |
| Natural Earth 110m GeoJSON | 6866c877d39cba9c357620878839b336d569f8c662d3cfab4cb1dbe2d39c977f |
| Natural Earth 50m GeoJSON | 3e458fc036ad0a66411f2c1e6cac49c5d7bfb81cb1123bc513b22511a2b7fdeb |
| flag-icons source tar | 0a215b144c1bd18f26dadcfea2c4eff3219c11da352ebbc0c4f0b8283e2f45a2 |

make-country-sources.py builds the two roster/capital snapshots from downloaded UNGEGN dashboard pages, M49 HTML and F20 XLSX. make-world-data.py builds the executable dataset from the curated table, role notes and downloaded 110m/50m GeoJSON files. The sources are local at runtime; no API/network requirement.

## Record compatibility and routes

Local storage schema stays at v1. The pre-expansion World Explorer results carry no dataset version field, retain their original serialized bytes, and are labelled legacy 87-entry edition. Newly played World Explorer scores carry contentVersion world-195-v2; they have separate bests and new UTC date seed. This prevents mixing difficulty pools and preserves earlier personal records. No other game records or seeds change. No account data, achievement completions or production API changes.

Routes support whitelisted challenge slugs derived from the known visible labels, e.g. ?game=world&variant=flags, ?game=world&variant=location-markers, ?game=knowledge&variant=morse-code. Unknown, wrong-game or malformed variants safely default to that game's first built-in variant. A valid Encyclopedia article recall route overrides the built-in choice only after matching actual loaded article content; otherwise retain the valid built-in choice. URL parameters describe navigation, not a score, user ID or award.
