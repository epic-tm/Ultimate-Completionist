# Achievement remaster — review-only development pass

Base: latest main at `e83a29c3eace0fe1dc2ae069adf8781d55909065`. The 263-counted catalogue is already published by the 27 December release. This branch is not production and does not apply schema changes.

## Catalogue

| Domain | Published | Candidate additions | Review total |
| --- | ---: | ---: | ---: |
| Physical | 71 | 4 | 75 |
| Mental | 21 | 4 | 25 |
| Intellectual | 41 | 4 | 45 |
| Creative | 34 | 4 | 38 |
| Technical | 29 | 4 | 33 |
| Practical | 30 | 4 | 34 |
| Communication | 24 | 3 | 27 |
| Convergence (not an eighth domain) | 13 | 2 | 15 |
| **Total counted** | **263** | **29** | **292** |

The central derived title is a 293rd displayed node, not an additional counted achievement. It remains The One Who Remained Human. The previous 17 Legendary and nine individually hidden counted milestones are retained; there is no invented need to add more rare medals in this pass. Counts are an outcome of identified gaps, not quotas or a cap.

No published IDs or definitions are removed or overwritten in the canonical JSON or embedded baseline literal. The [candidate audit](achievement-candidate-audit.json) contains an entry for every published counted ID, grouped assessment gate, 18 targeted requirement/verification proposals, 29 proposed new achievements and source URLs. This is a structural and skill-family review with targeted research, not a fresh independent empirical calibration of all 263 difficulty levels. The original source and calibration audit remains in `docs/review/catalogue-audit.json`. All previous approvals and rejections are preserved.

Examples: 2 km/10 km/half-marathon rowing progression and 400 m medley; auditory digit and abstract pattern memory; watershed mapping, quantitative analysis, optics and probability; original relief print, sequential comic, editorial design and music arrangement; version control, regression testing, GIS and spreadsheet modelling; vehicle care, water isolation practice, digital account safety and food safety; neutral mediation, concise briefing and constructive feedback; a naturalist field guide and consented oral archive. No filler badge for attendance, time spent, unsafe activity or buying equipment.

References establish skills, recognised event formats or good assessment practice, not certification of UC's provisional tiers. New assessments with novel thresholds need frozen question banks, trained review and independent calibration before release. No external source text, score, images or proprietary assets are redistributed.

## Review fixture safety

The proposed overlay is loaded by the atlas only when:
- parent is a different window with explicit `UC_MASTER_REVIEW === true`;
- served via localhost/127.0.0.1/[::1] (or file preview);
- parent route ends in `/master/atlas.html`.

A normal app entry point, missing flag, or production origin observes the original 263 catalogue. The integrated fixture has no production sync. No migration is present or needed to inspect candidate requirements. Candidate completion is only meaningful in disposable fixture state. Before publication review new canonical version, published title snapshots (including the released 263 version), server-side catalogue additions, ranking denominators, and proof compatibility.

Private practice percentages (0–99), pins and last 60 progress events per achievement are stored in a separate account-scoped local namespace. They never enter public completion, proof or ranking exports. Existing completion writes and historical save IDs remain intact. Private notes are not yet account-synced or exportable; state does not claim verification. Completion dates remain the pre-existing completion dates; history displays the app's date where available.

## User interface

- Original supplied 52×52 standard/challenge/earned frames and approved card design are untouched.
- Replaced depth/tier rows with ordered progression forests; parents centred over child spans; shared orthogonal junctions, no special Legendary edge styling or visible difficulty legend.
- Seven manually arranged unequal sectors around convergence, ordinary backbone and family links, central title caption; sector buttons focus the map without replacing the overview. Normal entry shows human-sized nodes at 100%; explicit Fit reveals the entire map, and Core returns to the centre.
- Secondary/cross-domain relationships remain navigable in the detail panel rather than forcing crossing edge spaghetti. Navigation connectors express conceptual grouping, not compulsory unlocks.
- Added all-achievement search, pinned list, partial tracking, history, completion date and an achievement-made toast. The close button/title remain visible in a sticky detail heading on mobile.
- Search results and catalogue list render in 100-entry increments; hidden list DOM no longer duplicates the graph. Expanded card heights are cached and progress is captured once per render; geometry handles future growth.
- Supports desktop sidebar and mobile scrolling domain tabs, skill selector, keyboard pan/zoom, mouse/touch pan and pinch. Deep link format: `master/atlas.html?achievement=physical%2Fp-run1`; validated domain/id before opening. Guide link invokes the parent handbook router, otherwise deep-links to review knowledge hub in preview.

### Original icon work

Native 16×16, no interpolation, all displayed achievements use an outline-remastered sprite renderer. 45+ new original semantic silhouettes and milestone quantity variants, with 198 distinct pixel variants across 293 displayed nodes in the current inventory rendering. Families can intentionally share a silhouette; this is not 293 individually hand-drawn unique assets. Recognisable sports equipment, printed graphics, books, tools, programmes and objects replace many repeated general icons. Numbers refer to real achievement milestones, not difficulty. Historical profile sprite rendering is unchanged. Hidden achievements do not reveal their icon on the tree until earned. No Minecraft textures, font or audio were added. Existing embedded UC typography is preserved for card continuity; its provenance remains a separate release concern. See permanent design system.

## Verification

Run from the repository root:
```sh
node tests/catalogue.test.cjs
node tests/access-transition.test.cjs
node tests/layout.test.cjs
node tests/master-achievement.test.cjs
CHROMIUM_PATH=/path/to/chromium node tests/browser.test.cjs
CHROMIUM_PATH=/path/to/chromium node tests/master-achievement.browser.cjs
```

Actual headless Chromium 158, 1440×900 desktop and 390×844 mobile emulation. Base suite verifies existing IDs, legacy saves, original 52×52 frames, images, search, all domains and progress; candidate suite verifies safety gate, 32 layout combinations and synthetic 1,293-node geometry. Candidate browser tests demonstrate initial 100% core, full-map fit, native sprites, deep linking, proposed content, partial progress 37%, pin and pinned filter, history, guide route, completion and undo, persistence after reload and zero requests to production or Supabase. Candidate screenshot output is configured by `UC_SCREENSHOT_DIR` (defaults to /tmp/uc-achievement-screenshots). Rendered desktop/mobile actual screenshots inspected, then refined branch connectors, sprite discrimination, sticky title/close, readable toast above modal, source labels and central final caption, and rendered again.

Native iPhone Safari, touch-device physical latency, full keyboard accessibility audit, production account sign-in, server-side claims and ranking/version migrations are not validated. Browser tests use a fixture account only. The new assessment criteria and source lists need final user review. The remaster is a working review demonstration, not production release.
