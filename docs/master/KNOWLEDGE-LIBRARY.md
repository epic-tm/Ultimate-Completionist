# Encyclopedia and Handbook · review release

**Status:** working browser-local review slice, not production publication or complete coverage. This branch is based on main `e83a29c` and preserves all account/progress implementation. It introduces content and UI under `master/knowledge/` only, with the shared original fonts/tokens/audio/routing supplied by the master integration branch. It does not write Supabase, achievement progress, credentials, or account tables. No data migration.

## Coverage and content architecture

- 46 authored, referenced Encyclopedia articles in 16 requested subject categories (Mathematics 5, Physics 4, Chemistry 4, Biology 3, Astronomy 3, Geography 2, History 3, Philosophy 2, Economics 2, Computing 3, Engineering 3, Languages 2, Arts 2, Music 2, Psychology 2, Practical knowledge 4).
- 59 authored Handbook pathways (Physical 17, Mental 4, Intellectual 8, Creative 9, Technical 6, Practical 9, Communication 5, Convergence project workshop 1). The latter is a cross-domain project workshop, not an eighth domain. All 264 original catalogue entries (263 counted achievements + derived final) have a linked relevant pathway. These are grouped skill guides, **not** 264 bespoke courses or certified assessments. The catalogue's exact requirement and verification are surfaced separately. Specialized/high-risk achievements route to accredited instruction and official assessment; the guide never claims that reading certifies competence.
- 210 unique recall prompts with original answers: 92 article cards + 118 guide cards. Each stable ID, linked article/guide, subject and answer is exported. Knowledge Arena can use free-response self-checks rather than fabricated multiple-choice distractors.
- 16 subject-themed native 16×16 book images and seven domain sprites plus convergence workshop sprite. All art is original hand-authored raster pixels; `generate-icons.py` is reproducible. Schematic SVG diagrams are original code (no external image download or copied game assets). Uses shared design reference and OFL Pixelify Sans/VT323 substitutions instead of protected Minecraft fonts. Optional shared synthesized UI click (off by default), no external music or sound assets added.
- Article data: stable ID, subject, difficulty, intro, concepts, deeper explanation, worked example, application, misconception, two recall prompts, prerequisites, bidirectional related content, related minigames/achievements, references and optional diagram.
- Guide data: stable ID, domain, equipment, entry point, foundational techniques, progressive exercises, corrections, practice guidance, observable milestones, advanced techniques, test protocol, safety, references, related articles/skills, recall, optional minigames and achievement IDs. Personal milestone checkmarks do not update achievement records.

## User experience and integration contract

- `master/knowledge/index.html?mode=encyclopedia|handbook` opens the library; `?article=knowledge.physics.motion` or `?guide=skill.running`, or `?mode=...&entry=<id>` opens specific content. `?achievement=physical/p-run5` resolves a baseline guide and shows catalogue-specific verification details when the catalogue is available.
- `?q=<search>` opens search; `?shelf=<subject/domain>` filters; article difficulty and prerequisite filters support topic-path browsing. The topic-path view displays shelves and a compact hierarchy of prerequisite references; the reading page connects directly to prerequisite and related topics, rather than pretending to be a complete global topology graph.
- `content.js` ES module exports `articles`, `guides`, `subjects`, `allEntries`, `getEntry(id)`, `getLinkedEntries(id)`, `getRecallCards(id)`, `findGuideForAchievement(id)`, `searchEntries(...)`, `contentVersion`. No account communication.
- Recall: `../recall/index.html?article=<id>` / `?guide=<id>`; Minigames: `../games/index.html?game=<world|memory|maths|reflex|typing|knowledge>`, with article-specific Knowledge Arena filter. Atlas: `../atlas.html?achievement=domain/id`. Master hub route is `../index.html`.
- New candidate IDs are handled by optional `candidate-guide-map.js` from the Achievement branch. `data-candidate-coverage=direct-core|partial|missing` truthfully displays specific gaps; only a mapped direct-core guide can open a primary guide and still displays gaps. Integration tests cover `physical/p-row2k` missing, `creative/c-arrange` direct-core; no absent course masquerades as a guide.
- Bookmarks and guide milestones persist locally under `uc.master.knowledge.v1`; shared `route.js` captures safe resume URLs. No contact info or private study data leave the device from this feature. If localStorage is disabled, browsing still works. Existing user saves untouched.

## Research and licensing

All copy and worked examples were authored for this project. References are link-only; do not reproduce the source book figures, prose, recordings or third-party assets. Sources verified via search include OpenStax math, physics, chemistry, biology, economics, history, philosophy and psychology; NASA Science; National Geographic Education; USGS; MIT OCW; MDN; Getty Education; Open Music Theory; Council of Europe CEFR; World Cube Association; FIDE; NHS; Swim England; Mountaineering Ireland; Cycling Ireland; RSA; British Skydiving (clearly identified UK context, not Irish eligibility); PHECC; FSAI; Ireland CCPC; RHS; ITU M.1677. Some references are broader supporting resources rather than a specific standard for a guide. Proposed practice examples and milestone checklists are original learning aids and are not externally certified. Official verification remains in the catalogue. Review and update dates/standards before publication, especially regulated or dangerous activities.

## Testing/visual refinement

- `node master/knowledge/test-content.mjs` validated 46 articles across all 16 categories, 59 guides, 210 unique Recall IDs, 264/264 catalogue mappings in the original baseline, no unresolved internal links or unknown achievement IDs, URL scheme and schema checks.
- `python master/knowledge/test-browser.py` using actual Chromium headless (Playwright, desktop 1440×900, mobile 390×844, touch emulation). Verified full browse, keyword search, difficulty and subject filters, topic paths, direct achievement/guide route, linked articles, Recall and Minigames target params, bookmark persistence and filtering, milestone checks after reload, candidate direct-core/missing state, keyboard focus order, named image/form basics, no horizontal overflow or page JS errors. Tests pass with integrated shared assets and optional candidate mapping present. Chromium emulation is **not** a verified actual iPhone Safari run.
- Captured and inspected desktop library, desktop article, desktop Handbook, desktop milestones, mobile browse, mobile article, mobile guide, candidate gap. First visual revision changed uneven inventory rows to an eight-column grid; after inspection identified ugly wrap in Mathematics/Engineering, replaced with four-by-four shelves and readable full labels. Mobile reading was refined to omit tall mode tabs while reading, keeping a clear local Books back button and top hub Back. Re-rendered and inspected both sizes. All final screenshots saved locally for root report.

## Known gaps / backlog

1. Review content with qualified subject experts and teachers, deepen each subject into structured multi-topic courses; fewer topics presently reach advanced level. Some references are introductory texts; add section-level references and independently reviewed practice/assessment sets. No claim of exhaustive knowledge coverage.
2. Expand grouped Handbook pathways into skill-specific chapters and criterion-specific assessment banks, particularly the new proposed catalogue candidates; high-risk activities continue to require recognized supervised training. Candidate-map gap statuses remain authoritative for unimplemented candidate guidance.
3. Add richer cross-topic graph visualization, accessible deep navigation, more original diagrams, larger authored recall banks, content editing/review/versioning workflow and offline media where appropriate. Current topic path view is compact prerequisite-based browsing, not a fully plotted network.
4. Actual iPhone Safari screen reader/touch QA, formal accessibility audit, and real-device visual comparison remain required. Add account-linked local-data opt-in migration only after authenticated privacy design, consent and conflict tests. No production publication by this work.

## Additive follow-up · content v2026-12-28.2

The first release above remains historically accurate for commit `3fa06eb`. Accessibility/CSP commit `247131c` uses visible accessible names, one main landmark at mobile browse and strict local runtime policy. The expansion builds on it and preserves the original 46 articles, 59 guides and 210 recall prompt IDs/data exactly.

**Current expanded counts:** 61 articles across all 16 categories (+15, including six Advanced articles), 85 learning pathways (+26 candidate-specific), 307 linked recall prompts (+97). Baseline catalogue links remain 264/264 inclusive of the derived final. Candidate IDs remain separate from baseline `.achievementIds` and appear visibly labelled Proposed; checking local guide milestones cannot award them. All 29 candidates now have a dedicated authored core pathway. This means genuinely tailored instruction and candidate-specific testing/safety guidance, **not completed official qualification, frozen independent assessment bank, or approval of candidate achievements**.

### New depth and candidate practice

| Area | Added article/guide content |
|---|---|
| Mathematics | Combinations and expected value, integrals, signed running totals, mixed probability practice |
| Physics and chemistry | Refraction/thin lenses, wave optics, synthetic titration calculations and teacher-approved practical route |
| Geography and computing | Drainage divides from contours, spatial data/CRS, GIS analysis, spreadsheet validation/reconciliation, Git branching and recovery, controlled regression fault testing |
| Biology and history | Diagnostic species identification with safe field guide, consented oral history and preservation |
| Psychology and communication | Working memory, one-pass spoken digits, ordered binary grids, constructive feedback, neutral mediation, source briefings, two-learner revisions |
| Physical | Supervised indoor-rowing progression (2,000/10,000/21,097 m) and coached 400 m individual medley |
| Creative | Original relief edition, sequential comic, eight-page editorial publication and original arrangement (no reproduction of protected music) |
| Practical | Disposable account security/recovery, supervised FSAI-based controls/temperature-log training, manufacturer-guided parked car checks, disconnected/mock water isolation |

Additional references include verified OpenStax topic-specific chapters, USGS, QGIS training manual, Microsoft Support, Pro Git, Python unittest documentation, Concept2, World Rowing, World Aquatics overview, UK NCSC, FSAI training/skills, MII ethics, EEF, National Biodiversity Data Centre (Ireland), OHA, National Gallery of Art, Library of Congress, Adobe typography guidance, RSA and Uisce Éireann. References are link-only; specific regulated training and current local standards must be verified by authorized qualified professionals. User-provided or original music only; no scores, recordings or copied Minecraft assets added.

### Candidate-map reconciliation

`candidate-guide-upgrades.js` exports `candidateGuideUpgrades`, `candidateDefinitions` and `getCandidateUpgrade(domain/id or id)`; `docs/master/knowledge-candidate-upgrades.json` provides machine-readable **proposed** map update. It does not replace the independently authored `candidate-guide-map.js` (root owns integration). Each of the 29 entries now maps to a real `guideId`, related knowledge and an explicit unresolved assessment gate. The original catalogue's proposed requirements and verification are surfaced exactly in the candidate guide's expandable achievement section; they are not added to canonical released definitions. `findCandidateGuideForAchievement()` is separately exported; `findGuideForAchievement()` remains baseline-only. Example: `?achievement=physical/p-row2k` opens `skill.indoor-rowing` with a visible candidate notice, `?achievement=technical/t-gis` opens `skill.gis`, and `?achievement=creative/c-arrange` opens `skill.arrangement`. The earlier map statuses/metrics describe pre-expansion history; current upgrade is 29 direct-core, 0 partial, 0 missing, pending integration review. Remaining gaps are independent content/assessment review, qualified observations, actual proof and explicit catalogue approval, not absent guide text.

### Additional validation and visual loop

`node master/knowledge/test-content.mjs` validated 61/16 articles/categories, 85 guides, 307 unique Recall IDs, no unresolved relations or source references, 264/264 baseline catalogue coverage and all 29 distinct proposed candidate mappings with valid guide IDs; none are silently inserted in baseline IDs. Browser flows test advanced difficulty, new candidate deep links, prior routes, responsive controls, bookmarks/checkmarks, return-to-list, keyboard order, no overflow and no page errors. Axe-core scanned desktop/mobile browse, article, guide, advanced article and candidate guide (10 route scans; WCAG 2.0/2.1 A/AA + best-practice rules): zero violations. Added strict CSP to review index. Candidate notice originally repeated all related guide links, making mobile readers scroll past excessive material; moved related links to the existing related section for direct-core and compacted candidate notice, then re-rendered desktop/mobile. Direct route selects and scrolls the appropriate shelf/index row. Captured `/tmp/uc-knowledge-screenshots/{desktop-candidate-rowing,mobile-candidate-gis,desktop-advanced-article,mobile-advanced-article}.png` along with baseline route screenshots. Actual iPhone Safari remains unverified.

### Still unfinished

Full independent subject review, assessed question banks, specialist instruction and all professional/physical verification; comprehensive subject coverage through school and university levels; actual iPhone Safari and screen-reader testing; content editing and moderation model; privacy-safe opt-in account synchronization. No production data was modified, no credentials used, no new candidate is awarded or active outside approved review. 

`python master/knowledge/test-all-routes.py` additionally rendered all 146 content routes (61 articles + 85 guides) and all 29 candidate achievement deep links at both 1440×900 desktop and 390×844 mobile, **350 actual browser route visits**, verifying expected content title, at least two recall prompts per entry, candidate title and exact Atlas link, no horizontal overflow and no page JavaScript errors. All passed.

## Depth extension · content v2026-12-28.3

This additive review now contains **100 articles (+39), 85 learning pathways, 425 stable linked recall prompts (+118), and 23 additional original SVG diagrams**. The seven domains and 16 knowledge shelves are unchanged. The earlier 307 prompt IDs and front/back text remain intact. Twenty-two of the 39 new topics are Advanced, 17 Intermediate. No prior article or achievement IDs were removed; `skill.chess` now links to the real Strategy Arena game route, and Ear Lab is now linked from both music articles, voice and composition pathways. Prerequisites are tested as a directed acyclic graph; related links deliberately permit reciprocal connections. The graph browser automatically includes all added topics.

| Shelf | New referenced topics |
|---|---|
| Mathematics | Trigonometry/radians, vectors, exponentials/logarithms, constrained optimization, binomial/normal distributions, sampling confidence intervals, hypothesis tests |
| Physics | Momentum, waves/standing modes, thermodynamics, electric field/potential |
| Chemistry | Kinetics, equilibrium, redox, organic functional groups |
| Biology and astronomy | Evolution, ecosystems, stellar spectra |
| Languages | Phonetics, phonology, morphology, syntax |
| History | Silk Roads and Indian Ocean exchange, print/public sphere, Irish famine archival records, Irish parliamentary institutions |
| Philosophy | Epistemology, ethical reasoning |
| Economics | Elasticity, specialization/comparative advantage, inflation and GDP |
| Engineering | Static equilibrium, stress/strain, feedback control |
| Psychology | Retrieval/spacing, motor attention, cognitive biases, experimental design, conditioning |

Every entry has original introductory and deeper text, at least three key concepts, an original worked example, an application, a misconception correction and two or more recall prompts. Prerequisites, relevant articles, guides, achievement references and Minigames links use actual stable identifiers. Models and sample figures are marked synthetic/schematic when applicable. Diagrams were authored in code, not copied from textbooks. The illustrations cover unit-circle geometry, vectors, growth, optimization, sampling, distributions, wave patterns, momentum, thermodynamics, electric fields, reaction profiles, structural chemistry, ecosystems, spectra, syntax, exchange networks, comparative advantage, beam equilibrium, material stress, feedback and research design.

Sources checked for this extension include topic-specific OpenStax chapters in Precalculus 2e, Calculus 1, Introductory Statistics 2e, College Physics 2e, Chemistry 2e, Biology 2e, Astronomy 2e, World History, Introduction to Philosophy, Principles of Economics 3e and Psychology 2e; Essentials of Linguistics 2e; National Archives of Ireland (poor law/famine archives), National Museum of Ireland, Houses of the Oireachtas history resources, MIT OCW statics/thermostat examples; original published learning-method studies and syntheses (Roediger & Karpicke 2006, Cepeda et al. 2006, Rohrer et al., Chua et al. 2021). Each article stores its individual source title and HTTPS URL; no source is fabricated or reproduced verbatim. Source links do not certify every practice example or qualification. The engineering and chemistry diagrams are conceptual, not instructions for real safety-critical systems or unsupervised experimentation.

Remaining limitations: introductory and intermediate coverage is still incomplete, many disciplines have only two to six topics, deeper specialized applications and independent teacher/subject review are needed, and article-linked recall is not a psychometrically validated mastery assessment. Audio pronunciation models and diagrams beyond those provided require further original/licensed assets. No changes were made to production data, account synchronization or catalogue verification.

Validation: Node content checks pass with 100 articles, 85 guides, 425 unique prompts, all article/guide relation targets and prerequisite DAG, 264/264 released achievement mappings, 29 separate candidate mappings, and 23 depth diagram definitions. Playwright desktop 1440×900/mobile 390×844 passed all library workflows, advanced/subject filtering after expansion, new depth routes, populated prerequisites/next links, diagram rendering, actual Ear Lab and Strategy Arena deep links, and no overflow/page errors. Axe checked six route types per viewport (12 scans) with zero violations. Real screenshots were rendered, inspected and refined once more to separate text from the normal curve's central dashed line; final screenshots `/tmp/uc-knowledge-screenshots/{desktop-depth-distributions,desktop-depth-diagram,desktop-depth-graph,mobile-depth-thermodynamics,mobile-depth-diagram,mobile-depth-graph}.png`. Actual iPhone Safari remains untested.

## Handbook specialist expansion · content v2026-12-28.4

An audit of published achievement-to-guide mappings found genuinely distinct abilities sharing wide introductory guides: e.g. software release engineering, API design, databases, performance profiling and accessibility; household planning versus food preservation; foreign-language mediation versus general language study; and blindfold chess versus competitive rapid chess. This follow-up expands those core gaps instead of duplicating nearly identical rating/distance variants or targeting equal domain totals. **18 new focused pathways cover 21 distinct released achievement IDs**, bringing the library to 100 articles, 103 guides and 479 unique Recall prompts (+54). Existing 85 guide IDs/data, 425 recall prompts, candidate maps and original catalogue identities/requirements remain intact. Each new path includes a diagnostic beginner task, equipment, technique, ordered practice, error corrections, milestones, advanced training, specific safety/limitations, objective criterion/evidence and three recall prompts. All exercises/examples are original, and sources are link-only.

| Focused pathway | Published achievement IDs |
|---|---|
| `skill.relational-database` | `t-database` |
| `skill.api-development` | `t-api` |
| `skill.release-engineering` | `t-release` |
| `skill.accessible-web-testing` | `t-accessible` |
| `skill.ml-evaluation` | `t-model` |
| `skill.performance-profiling` | `t-benchmark` |
| `skill.meal-preservation` | `r-preserve` |
| `skill.household-budgeting` | `r-budget` |
| `skill.orienteering` | `r-compass`, `r-navigation`, `r-orienteer` |
| `skill.language-mediation` | `k-interpret` |
| `skill.structured-interview` | `k-interview` |
| `skill.workshop-teaching` | `k-workshop` |
| `skill.accessible-explanation` | `k-access`, `k-explain` |
| `skill.character-sheet` | `c-character` |
| `skill.sight-reading` | `c-sightread` |
| `skill.interface-prototyping` | `c-interface` |
| `skill.video-editing` | `c-edit` |
| `skill.blindfold-chess` | `i-chessblind` |

**Mapping precedence:** `findGuideForAchievement()` still returns the original broad mapping for compatibility. `findSpecialistGuideForAchievement()` resolves the new explicit one-per-achievement Map; `findPreferredGuideForAchievement()` resolves focused then original. The Handbook router uses preferred when an achievement is requested directly; explicit `?guide=<old-id>` or `?entry=<old-id>` continues to select that guide. A candidate achievement still uses the separate `candidate-guide-upgrades.js` mapping when no released match is found. Direct focused routes open the relevant domain shelf automatically; focused entries are labeled on the list and cover. Both the old broad and new focused entry remain connected via stable related IDs, and old saved milestone data remains local to the old guide ID, not transferred falsely to a new route. A focused guide is not an achievement award and no independent proof is generated.

**Evidence and safety:** references checked include official PostgreSQL tutorial and foreign keys, GitHub Actions CI and artifacts, OWASP REST guidance, Python profilers, scikit-learn data leakage guidance, W3C WCAG 2.2/keyboard techniques, FSAI cooking and storage, Ireland CCPC budgeting and bills, British Orienteering beginner resources, Council of Europe CEFR mediation companion volume, Oral History Association best practices, EEF feedback and worked examples, Getty art education, ABRSM Grade 3 specimen publication (reference only), GOV.UK prototype/usability research guidance, Adobe Premiere documentation and FIDE Laws of Chess. No protected score, footage or artwork is provided. All software examples use synthetic or public non-sensitive data in authorized disposable environments. Household budget figures/products are fictional and not financial advice; food and outdoor practices defer to current authoritative safety advice and qualified supervision. All specialty certification and actual achievement verification remain external independent tasks.

Remaining high-value focused pathway gaps include longer-form writing and film production, advanced musical ensemble/performance qualifications, distinct physical race and athletic techniques, secure lab backup/recovery, practical repair/garment construction, household management, negotiation and facilitation, and convergence projects. The current guide count does not imply each separate ability has an independently reviewed dedicated assessment bank.

Validation: Node schema/ID/reference and prerequisite checks passed; all 21 preferred routes map to a distinct focused guide while the original broad mapping and candidate mapping remain valid and connected. The complete desktop/mobile Playwright browser workflow passed with new focused database and workshop pages, Recall link, old explicit guide route and reverse focused link, and local milestone persistence. Fourteen axe-core desktop/mobile route scans (including focused guide) had zero violations. First screenshot showed a specialist route opening amid unrelated candidate guides in the all-shelves list; refined direct achievement routes to open the matching domain shelf, rerendered and inspected tablet/desktop style and mobile layouts. Final screenshots `/tmp/uc-knowledge-screenshots/{desktop-specialist-database,desktop-specialist-exercises,mobile-specialist-workshop,mobile-specialist-exercises}.png`. Mobile is Chromium emulation, not confirmed iPhone Safari.
