# Ultimate Completionist — public benchmark workbench (review only)

Base: latest main e83a29c3eace0fe1dc2ae069adf8781d55909065. Separate review branch. No modifications to the published 263-achievement catalogue, existing IDs, users' progress, database, claims, rankings or main.

## Working demonstration and integration

Local review entry: **master/assessments/index.html?protocol=m-arithmetic**, or **?protocol=mental%2Fm-arithmetic**. Each protocol ID is its achievement ID. The page is intentionally unavailable on non-localhost origins. It contains original single-player free-response practice and observer protocol descriptions, not an official exam, multiplayer ranked mode, credential, or server-authorised evidence service.

**master/assessments/protocols.js** exports PROTOCOLS, getProtocol(id), playableProtocols(), PROTOCOL_VERSION (2026-12-28.1), GENERATOR_VERSION (uc-practice-v1) and references. getProtocol validates domain/id when provided; nonexistent IDs return null. Every protocol includes a playable boolean, kind, existing or proposed achievement category and criterion, conditions, scoring, failures/retry, independent evidence requirements, limitations, sources and shared learning links. A review-only atlas can expose a benchmark link only when getProtocol(n.id) exists, choosing label “Benchmark practice · unverified” for playable entries or “Observer protocol · review” otherwise.

No menu duplication: use achievement detail or resume links. Workbench backlinks open the atlas (../atlas.html?achievement=domain%2Fid), Handbook foundations (../knowledge/index.html?mode=handbook&entry=skill.x), Encyclopedia articles and existing Minigames. Related Handbook entries for proposed candidates are expressly foundations, not fabricated complete candidate-specific guides. The workbench imports only the games' factual world and element data; never the account/sync code. It uses the permanent shared Pixelify Sans/VT323 OFL-licensed visual system. No new proprietary game fonts, audio, artwork or music.

## Coverage: 28 explicit draft protocols

| Achievement ID | Display | Practice/observer mode | Target reflected from existing or proposed criteria |
|---|---|---|---|
| m-arithmetic | Mental Maths | Playable | 20 random ordered 10–99 operand pairs, exact products, 5 min |
| m-bigmath | The Human Calculator | Playable | 10 pairs of 100–999, exact, 10 min |
| m-calendar10 | Daykeeper | Playable | 10 valid distinct dates in one declared year spanning six months, 3 min |
| m-calendar | Human Calendar | Playable | 30 distinct dates 1900–2099, 10 min; at least five dates in leap years |
| m-digits | Number Vault | Playable | 100 newly generated digits including leading zeros, encode ≤5 min / recall ≤5 min |
| m-digits60 | Minute to Remember | Playable | 60 digits, encode ≤60 s / recall ≤3 min |
| m-binary | Binary Brain | Playable | 100 binary digits, 5 min encode / 5 min recall |
| m-deck | Mind Palace | Playable | 52 fresh cards, ≤10 min encode / ≤5 min recall |
| m-deck300 | Five Minutes of Memory | Playable | 52 cards, strictly under 5 min encode / ≤5 min recall |
| m-deck120 | Full Deck | Playable | 52 cards, strictly under 2 min encode / ≤5 min recall |
| m-deck60 | Memory Master | Playable | Under 60 s encode / ≤5 min recall; formal criterion requires two separate proctored attempts |
| m-deck30 | Blink and You Miss It | Playable | Under 30 s encode / ≤5 min recall; formal criterion requires two separate proctored attempts |
| i-flags50 | Standard Bearer | Playable | 50 free responses sampled without replacement from proposed fixed 75-country starter set |
| i-flags | Flying Colours | Playable | 195 shuffled flag free-recall names; visual key caveat below |
| i-periodic | Periodic | Playable | 118 shuffled atomic numbers, exact accepted name AND case-sensitive symbol |
| p-type | Keyboard Wizard | Playable | Three separate ≥100 correct-character WPM / ≥98% final accuracy / continuous 60 s each |
| m-signedsum | Running Total (candidate) | Playable | 10 lists of eight signed two-digit values once every 3 s, ≥8 exact final sums |
| m-pattern | Pattern Keeper (candidate) | Playable | 12 distinct balanced 5×5 patterns shown 10 s each, ≥11 exact ordered grids |
| i-probability | Against the Odds (candidate) | Playable, numeric diagnostic | 10 original problem structures including conditional probability, independence, combinations, expectation and misleading intuition |
| i-optics | Bending Light (candidate) | Playable, partially manually marked | 8 objective questions + 2 written/diagram/application tasks; independent reasoning review |
| i-titration | The Endpoint (candidate) | Playable, paper-only prerequisite | Five hypothetical quantitative-analysis checks; real supervised practical achievement remains distinct |
| m-spoken30 | Listen Closely (candidate) | Observer-only | 30 one-pass auditory digits; public sequence generator, no calibrated audio player |
| m-spoken60 | Echo Chamber (candidate) | Observer-only | 60 one-pass auditory digits per attempt, two independent sequences |
| p-reflex | Lightning Reflexes | Observer-only | ≥30 valid trials in each of two calibrated sessions, each median <180 ms |
| p-cube30 | Speedcuber | Observer-only | WCA-style confirmed Ao5 <30.00 s |
| p-cube20 | The Twenty-Second Barrier | Observer-only | Confirmed Ao5 <20.00 s |
| p-cube10 | Beyond the Turn | Observer-only | Confirmed Ao5 <10.00 s |
| p-cube-oh | One Hand, One World | Observer-only | Confirmed one-handed Ao5 <45.00 s |

21 playable entries and 7 explicitly observer-only. Of these, 21 describe published criteria and 7 describe proposed criteria; five of the proposed criteria have practice demonstrations (two are observer-only). All actual verification, evidence adjudication and final criteria approval remain separate. This is a useful first assessment subset, not a complete 292-node assessment bank.

## Exact protocol distinctions

- Public practice uses a reproducible 32-bit seeded pseudorandom stream with rejection-sampled integer ranges and Fisher–Yates shuffle. The seed and source code are deliberately public. Independent assessment requires actual independently issued, unseen inputs and an observer, not client-side concealment or a screenshot. Repeating a known seed is feedback/debug practice, not evidence of transfer.
- Decimal and binary sequencing retains leading zero(s), duplicates and all original positions. Timed deck tasks distinguish the strict under cutoff from the nonstrict recall limit. The current published Number Vault recall window remains five minutes; the suggested ten-minute refinement is not activated.
- Calendar uses UTC proleptic Gregorian dates in the declared practice range and rejects invalid leap dates. Entire distinct samples are redrawn until the published spread condition holds. The existing phrase “leap-year dates” is interpreted as dates in leap years, not necessarily 29 February. This interpretation and any wider single-year formal scope should be frozen by approval.
- The one-pass browser question UI reveals explanations only after final submission; this practice interface is not a new verification condition for the released criteria. Timed products permit no scratch work under the published requirement. Browser timing is monotonic (performance.now), answers arriving beyond deadline are not accepted, and hidden-tab/interrupted paced attempts are invalidated. Timing, modality and accessibility accommodations must be predeclared in supervised assessment.
- Signed-sum browser practice proposes a 15-second answer window for consistency; the candidate does not define an answer limit. Pattern reconstruction has no approved recall time; current practice is self-paced after presentation. No new formal timing rule is implied.
- Typing: five-character word equivalent including spaces/punctuation; correct final positional characters divided by five per minute, plus final positional character accuracy and uncorrected per-insertion accuracy. Backspace permitted, assisted insertion/paste/drop/replacement blocked in UI. Freeze the final-vs-raw accuracy interpretation and allowed hardware/input methods before claims. Only a distinct full 60-second run can meet a local diagnostic target. A temporary three-passage series resets on reload, remains local and cannot establish independence.
- Reaction-time helper aggregates only observer-preclassified results, reports counts, excluded trials, median and IQR. It cannot verify display/input calibration, hardware latency, anticipation, or independent participation. Refuse to treat five-trial browser minigame scores as formal physiological measurements. WCA helper computes mean of the middle three from five confirmed adjudicated centisecond results (including penalties already applied), one DNF/DNS may be dropped, two results => DNF, nearest centisecond rounding for this under-ten-minute scope. It does not generate WCA random-state scrambles or judge inspection/one-handed fidelity.

## Public factual key snapshot

[ASSESSMENT-DATA-KEYS.json](ASSESSMENT-DATA-KEYS.json) stores all 195 roster entries, proposed starter 75 (six documented regions), accepted aliases, each local flag SVG SHA256, all 118 element facts and their exact key hashes. Browser challenge results include a lightweight non-security public fingerprint for reproducing practice. The SHA256 manifest records data bytes, not a signature or proof of authentic assessment.

The 195-entry scope mirrors the reviewed World Explorer data: [UN members](https://www.un.org/en/about-us/member-states) and [non-member observer entities](https://www.un.org/en/about-us/non-member-states), with explicit documented geopolitical naming issues. Aliases normalize case, punctuation, spacing and diacritics; accept specified unambiguous alternative names, no fuzzy matching or bare Congo/Korea. Colliding aliases are removed. A practice learner may be shown all 195 flagged entries; no options or clues. The 4×3 flag-icons assets (MIT, commit 800b69b1fdc022f14592d15ee4335d1db3b0f723) are standardized identification artwork, not exact official flag ratios. Indonesia/Monaco and Chad/Romania ambiguity responses require independent review, not automatic success. Formal assessment requires acceptance of official artwork ratio/colour, accessibility and frozen answer key. No recognised country-identification claim is made from the browser even at 195/195. The full flag run is disabled if the roster is incomplete, and missing SVGs invalidate a run rather than substituting placeholders.

IUPAC names/symbols source: [Periodic Table of Elements](https://iupac.org/what-we-do/periodic-table-of-elements/). Element names tolerate the released aluminium/aluminum and caesium/cesium variants only; symbols are case-sensitive. No full test is enabled with a partial factual key.

## Manual rubric examples (post-practice, not official questions)

Every practice problem is original with values generated for this project. Links inform concepts and standards; no copied textbook questions, official marking schemes, proprietary music/recordings, or exam-paper reproductions.

**Probability, proposed review**: score one point per correctly reasoned item (declared model/sample space, valid conditional/independent/combinatorial/expected-value method, and numerically correct result within agreed precision). The original misleading-intuition item tests independent outcomes; recent equal draws do not change next probability in a fair independent model. Keep the candidate's ≥8/10 target. Public numeric scores don't evaluate written reasoning. [OpenStax probability/combinations/expectation](https://openstax.org/books/contemporary-mathematics/pages/7-key-concepts).

**Optics, proposed review**: assess numerical questions for correct sign convention, units, physical reasoning and precision. Ray diagram prompt: parallel ray refracts toward far focal point; central ray approximately straight; image beyond lens between F and 2F, real/inverted/diminished for object beyond 2F. Application prompt: distinguish camera focusing geometry from interference in an anti-reflection coating, without claiming complete cancellation for all wavelengths/angles. Both application explanations and the ray representation need independent human review. Keep ≥8/10 criterion and require correct explanation of both applications; this explicit marking blueprint is an assessment proposal, not a published question bank. [Thin lenses](https://openstax.org/books/university-physics-volume-3/pages/2-4-thin-lenses), [Wave optics](https://openstax.org/books/university-physics-volume-3/pages/3-introduction).

**Quantitative acid–base analysis, proposed review**: the paper-only exercise supplies entirely hypothetical instructor readings for an abstract 1:1 analyte reaction. Assess exclusion of labelled rough reading, concordance under given rule, unit conversion, mole amount, concentration and stated conservative uncertainty model. Correct paper calculations are prerequisite evidence only. Actual candidate assessment needs teacher-approved low-risk laboratory setup, qualified supervision, correct calibration, repeat measurements, safe technique, independent calculations and uncertainty agreement; no home experiment or chemical procedure supplied. [Quantitative chemical analysis](https://openstax.org/books/chemistry-2e/pages/4-5-quantitative-chemical-analysis).

## Verification and release policy

Proposed [ASSESSMENT-EVIDENCE-SCHEMA.json](ASSESSMENT-EVIDENCE-SCHEMA.json) describes an observer-reviewed assessment record, including exact criterion/protocol/data/generator versions, opaque assessment ID, conditions and reasonable accommodations, calibration where appropriate, independently generated unseen input or official event, raw private artefact digest/opaque reference, score/timing, invalid reasons and independent reviewer status. It is not a server implementation, permissions model or claim-authorisation mechanism. It explicitly prevents public practice mode being labelled accepted/verified. Never collect names, private device identifiers, login credentials, medical information or public bearer URLs in a benchmark record. Evidence access, approvals, conflict-of-interest/self-review controls, retention limits, server-side validation and audit trail must be designed/authorised before deployment.

No passed practice button writes achievement completion or issues a claim. Browser client is fully inspectable/manipulable; no anti-cheat guarantee. Practice responses and temporary typing series remain in memory only, reset on reload. No browser storage, account, API, production URL or external network request is made during practice. The local-only workbench uses a self-only Content Security Policy (default denied; object/base/form denied; self scripts, fonts, connections, styles and images/data images). No shared route activity tracker is loaded. External source links are voluntary navigation only.

## Tests and screenshots

From integrated root:

    npm --prefix master/assessments test
    python master/assessments/tests/evidence-schema.test.py
    CHROMIUM_PATH=/path/to/chromium UC_AXE_PATH=/path/to/axe.min.js \
      node master/assessments/tests/browser.cjs
    # Regenerate public key snapshot after reviewed integrated data changes:
    node master/assessments/tools/build-data-key.mjs > docs/master/ASSESSMENT-DATA-KEYS.json

Unit tests validate all IDs and protocol semantics, reproducibility, exact arithmetic/time boundaries, valid Gregorian dates and leap century, card/digit/binary sequences including leading zeros, signed number and pattern generation, incomplete-data gates, full 195/118 fact keys and image hashes, numerical parsing, manual assessment separation, typing thresholds, reaction statistics, WCA average penalties and no verified status. The actual desktop/mobile browser test exercises arithmetic, memory, flag and element free recall (full 195 and 118 desktop passes on test fixtures, not a human skill result), probability, optics manual review, paper calculations, observer-only and interrupted attempts. Chromium controlled-clock tests exercise full timed typing, ten paced sums and 12-pattern reconstruction without waiting real time; no external request or browser storage. Browser screenshots captured at 1440×900 and 390×844, examined and refined mobile entry/action placement, distraction-free timed mode, answer focus, contrast and spacing. Eight Chromium axe WCAG A/AA checks (intro, arithmetic, flag free recall and typing at both sizes) returned zero violations. This is automated coverage, not comprehensive accessibility certification. Headless WebKit 26.5 also passed desktop/mobile ordinary question, sequence, flags/elements, paper/manual review, observer-only and interruption workflows under the self-only CSP; controlled-clock typing/paced/pattern cases run in Chromium only.

Browser/fixture tests are not physical iPhone Safari or timed device calibration. Flag artwork ambiguity, candidate rubrics/source-bank review, genuine supervision/verification infrastructure, official assessment approval and additional achievement protocols remain unfinished.
