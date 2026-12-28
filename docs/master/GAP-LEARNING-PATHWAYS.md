# Gap-audit learning pathways — review only

Base: `e44a99fc5685a42ad8dedc8c4e3502ff3c617248`, December 28, 2026. **No catalogue addition, award, activation, merge, production data or deployment.** The 292 review-counted achievements and ultimate title remain unchanged. These learning materials support meaningful gaps proposed for owner review in [the separate audit](CATALOGUE-GAP-AUDIT.md); they are not new badges, approved assessment standards or qualifications. Existing calibration and published identifiers remain intact.

## Content added

Six Encyclopedia articles and six directly linked Handbook pathways; 48 new Recall prompts (four per entry), four original SVG diagrams and 15 link-only primary/authoritative references. 106 total articles across 16 subjects; 109 total guides; 527 linked Knowledge cards. Existing 203 entries and 479 linked card objects were compared against the exact base with a deep equality assertion: every one unchanged. No gap entry has achievement or candidate achievement IDs. Suggested thresholds are identified as proposals, not awarded by a local checklist or minigame.

| Learning pathway | Encyclopedia | Handbook | Learning outputs |
|---|---|---|---|
| Proportional numeracy | `knowledge.mathematics.proportional-reasoning` | `skill.proportional-numeracy` | Worked → guided → independent problems in four categories, unit checks, reverse percentages, mixed retrieval, delayed practice; linked Maths Rush Proportions variant (provided separately in integrated build). |
| Civic literacy | `knowledge.history.civic-institutions` | `skill.civic-literacy` | Neutral fictional role, legislation, commencement, complaint-route and source checks in declared jurisdiction; Irish official source examples, no actual submissions or political-belief collection. |
| Weather interpretation | `knowledge.geography.weather-interpretation` | `skill.weather-chart-reading` | Synthetic contours, probability vs amount, UTC/local/valid-time distinctions, comparison and uncertainty, varied independent educational panels; no live weather guidance. |
| Original choreography | `knowledge.arts.choreographic-composition` | `skill.original-choreography` | Original motif, timing and spatial variation, contrasting phrases, safe adapted movement, documented feedback/revision and optional complete silent composition. |
| Isolated benign network | `knowledge.computing.local-networking` | `skill.isolated-network-lab` | Paper topology, intended address/lease and name checks, separately diagnosed simulated configuration mismatches; no external access/scanning/credentials. |
| Instructor-assessed cycling | `knowledge.practical.safe-cycling` | `skill.instructor-led-cycling` | Instructor-led readiness and controlled progression, safe decisions and redacted competency outcome. No independent road drill or risk requirement. |

All articles link to article-specific Knowledge Arena practice; all entries link to their new Recall prompts. Relevant existing guide/article relationships remain navigable through the common learning architecture. Practice exercises include worked answers and corrective feedback; the paths describe diagnosis, progressive practice, verification/feedback and retention independently of minutes spent. The network guide does not ship a simulator or claim that a real network has been configured. The cycling and choreography guides do not certify skill. Civic cases are educational, not legal advice. Weather exercises are not forecasting assessments or travel guidance. Official sources describe authentic disciplinary content and methods, not UC's bespoke proposed scoring thresholds.

## References and licensing

Source pages checked December 28, 2026. Original text, worked examples and schematic SVGs were authored for this extension. No official questions, protected weather charts, recordings, choreography, performer photographs or external graphics are copied. Source page titles and links are bibliographic only. Existing UI fonts and artwork are unchanged.

- OpenStax Prealgebra 2e (Rice University): [ratios/rates](https://openstax.org/books/prealgebra-2e/pages/5-6-ratios-and-rate), [proportions](https://openstax.org/books/prealgebra-2e/pages/6-5-solve-proportions-and-their-applications), [percent change](https://openstax.org/books/prealgebra-2e/pages/6-2-solve-general-applications-of-percent).
- Houses of the Oireachtas: [2025 parliament guide](https://data.oireachtas.ie/ie/oireachtas/communications/other/2025/2025-07-23_a-brief-guide-to-how-your-parliament-works_en.pdf); [Irish Statute Book commencement orders](https://www.irishstatutebook.ie/eli/isbc/commence.html); [Office of the Ombudsman complaint remit](https://ombudsman.ie/en/publication/96a1b-before-making-a-complaint/). Jurisdiction-specific sources must be updated before real use.
- Met Éireann: [surface analysis](https://www.met.ie/latest-reports/surface-analysis), [forecast explanation](https://www.met.ie/forecast-explained), [precipitation/pressure panels](https://www.met.ie/forecasts/atlantic-charts/precipitation-pressure). Provider-specific hourly rain probability definitions must not be generalized to all sources.
- National Core Arts Standards: [dance structures](https://www.nationalartsstandards.org/dance-glossary/dance-structures) and [revision](https://www.nationalartsstandards.org/content/revise).
- IETF: [DHCP RFC 2131](https://www.rfc-editor.org/info/rfc2131/) and [DNS RFC 1034](https://www.rfc-editor.org/rfc/rfc1034.html).
- Cycling Ireland: [Cycle Right stages](https://www.cycleright.ie/about/) and [UK Bikeability Level 2](https://www.bikeability.org.uk/get-cycling/cycle-training-for-children/bikeability-level-2/). Distinct standards; no equivalence claim. Trainer review, lawful conditions and age suitability remain mandatory.

## Screenshot gallery — actual Chromium at 1440 × 900 and 390 × 844

| Capture | Desktop | Mobile |
|---|---|---|
| Proportional article diagram | [View](screenshots/gap-learning/ratio-groups-desktop.webp) | [View](screenshots/gap-learning/ratio-groups-mobile.webp) |
| Weather chart comparison | [View](screenshots/gap-learning/weather-gradient-desktop.webp) | [View](screenshots/gap-learning/weather-gradient-mobile.webp) |
| Choreographic phrase map | [View](screenshots/gap-learning/movement-phrases-desktop.webp) | [View](screenshots/gap-learning/movement-phrases-mobile.webp) |
| Offline lab topology diagram | [View](screenshots/gap-learning/lab-topology-desktop.webp) | [View](screenshots/gap-learning/lab-topology-mobile.webp) |
| Proportional numeracy pathway | [View](screenshots/gap-learning/skill.proportional-numeracy-desktop.webp) | [View](screenshots/gap-learning/skill.proportional-numeracy-mobile.webp) |
| Choreography progressive exercises | [View](screenshots/gap-learning/skill.original-choreography-exercises-desktop.webp) | [View](screenshots/gap-learning/skill.original-choreography-exercises-mobile.webp) |
| Instructor-led cycling pathway | [View](screenshots/gap-learning/skill.instructor-led-cycling-desktop.webp) | [View](screenshots/gap-learning/skill.instructor-led-cycling-mobile.webp) |

## Verification

- `node master/knowledge/test-content.mjs` — passes all existing catalogue/link/structure/recall/search/prerequisite checks with additive content totals and new learning-only/diagram assertions.
- Exact base comparison: all 203 existing entries and 479 card objects deep-equal; catalogue-v2 JSON byte-for-byte unchanged.
- `UC_CHROMIUM=/tmp/chromium python master/knowledge/test-browser.py` — desktop/mobile existing flows pass (direct links, filters, search, prerequisites, bookmarks, milestone persistence, overflow).
- `UC_CHROMIUM=/tmp/chromium python master/knowledge/test-gap-learning.py` — desktop/mobile six article-guide pairs, 24 axe scans, each four-prompt content list, game-link route strings, persistent local checklist, no achievement links, no overflow. Also verifies actual Recall deep-linked seeded state for all 12 entry routes in both viewports. No actual route or network activity, and entirely synthetic/local-browser storage.
- Rendered diagram and guide captures reviewed for typography, readable captions, pixel scaling, layout and spacing; improved contour labels and screenshot framing and rendered again. Mobile is Chromium emulation, not physical iPhone Safari. Actual Proportions minigame variant implementation is in the separate integration work, not claimed tested on this branch.

Remaining: parent regenerates Unified Search and runs integrated Recall growth/regression checks; actual minigame variant, curriculum jurisdiction equivalence, instructor-reviewed rubrics, lab fixture review and third-party assessment remain separate release gates. No automatic completion or new count.
