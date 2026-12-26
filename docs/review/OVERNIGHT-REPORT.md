# Overnight Achievement System Review

**Status:** review branch only; no merge or production rollout authorized. Baseline: `4b8ecf2622f38a74c774536405f224672bd061ce`. Date: 27 December 2026 (Dublin).

## Catalogue results

**263 counted achievements** (166 previous, +98 additions, −1 consolidated). All 166 original counted IDs were audited individually. 165 retained active IDs were refined, one retained historically. The derived final title is excluded from the count.

| Domain | Before | Add | Retire | Proposed |
|---|---:|---:|---:|---:|
| Physical | 55 | 16 | 0 | 71 |
| Mental | 12 | 9 | 0 | 21 |
| Intellectual | 25 | 16 | 0 | 41 |
| Creative | 18 | 16 | 0 | 34 |
| Technical | 17 | 12 | 0 | 29 |
| Practical | 18 | 13 | 1 | 30 |
| Communication | 13 | 11 | 0 | 24 |
| Convergence Core | 8 | 5 | 0 | 13 |

| Tier | Count |
|---|---:|
| I | 19 |
| II | 50 |
| III | 87 |
| IV | 52 |
| V | 38 |
| Legendary | 17 |

Nine counted achievements have the independent Hidden flag. The final node remains non-counting and is not included in the Legendary count. No equal-count quota was imposed. No rejected calibration items were reintroduced. Exact requirements were made more testable, not scientifically calibrated.

## Addition list by domain

### Physical (+16)
- First Crossing (I, `p-swim100`)
- Beyond the Shore (IV, `p-swim-open3`)
- Tour de Somewhere (II, `p-cycle50`)
- The Long Way Home (V, `p-cycle200`)
- Triple Threat (III, `p-sprinttri`)
- Half Iron (V, `p-halftri`)
- Held Against Gravity (V, `p-frontlever`)
- The Arch (III, `p-bridge`)
- Find Your Rhythm (II, `p-dance1`)
- First Grading (II, `p-martial-grade`)
- The First Ascent (II, `p-climb-v2`)
- A Higher Place (II, `p-summit1000`)
- One Hand, One World (IV, `p-cube-oh`)
- Deck of Wonders (IV, `p-card-combo`)
- Flow State (IV, `p-pen-combo`)
- The Twenty-Second Barrier (IV, `p-cube20`)

### Mental (+9)
- Half a Thousand (IV, `m-pi500`)
- Five Minutes of Memory (IV, `m-deck300`)
- Never Forget a Face (II, `m-names`)
- Long Game (IV, `m-delayed`)
- Daykeeper (II, `m-calendar10`)
- Order of Magnitude (III, `m-estimate`)
- Mindcraft (II, `m-spatial-build`)
- Minute to Remember (V, `m-digits60`)
- Blink and You Miss It (Legendary, `m-deck30`)

### Intellectual (+16)
- World in Your Hands (I, `i-map50`)
- Standard Bearer (I, `i-flags50`)
- Capital City (II, `i-capitals50`)
- Elemental Understanding (III, `i-chemistry`)
- Beyond the Average (III, `i-data`)
- Explain Yourself (II, `i-proof-found`)
- Cipher of Languages (III, `i-linguistic`)
- Rosetta Mind (V, `i-iol`)
- Source of Truth (II, `i-media`)
- Where in the World (IV, `i-map-inference`)
- Tournament Tested (III, `i-fide1600`)
- Endgame Authority (IV, `i-chess1800`)
- Wordsmith at the Board (III, `i-scrabble`)
- Lexicon Champion (V, `i-scrabble-expert`)
- The Night Reader (II, `i-celestial`)
- Perfect Proof (Legendary, `i-math-olympiad-hidden`)

### Creative (+16)
- Colour Theory (II, `c-paint`)
- Taking Shape (III, `c-sculpt`)
- Gallery of One (V, `c-exhibit`)
- At First Sight (III, `c-sightread`)
- By Ear (III, `c-listen`)
- In Sync (III, `c-ensemble`)
- Virtuoso (V, `c-grade8`)
- Master of the Stage (Legendary, `c-diploma`)
- No Sheet Required (IV, `c-improv`)
- Cut to the Chase (II, `c-edit`)
- Behind the Camera (IV, `c-film`)
- Sound Architect (III, `c-sound`)
- Between the Words (II, `c-poem`)
- Page to Stage (III, `c-script`)
- Designed to Use (III, `c-interface`)
- Second Voice (II, `c-voice1`)

### Technical (+12)
- Clockwork (II, `t-automate`)
- Open the Gate (III, `t-api`)
- Relational Thinking (II, `t-database`)
- No Closed Doors (IV, `t-accessible`)
- Second Life (I, `t-recovery`)
- Ship It (III, `t-release`)
- The Toolkit (IV, `t-library`)
- Virtual Laboratory (III, `t-sim`)
- Good Connection (I, `t-solder`)
- From Screen to Shape (III, `t-fabricate`)
- Make It Faster (III, `t-benchmark`)
- The Maintainer (Legendary, `t-maintainer`)

### Practical (+13)
- Safe to Serve (I, `r-safefood`)
- Table for Eight (V, `r-banquet`)
- True North (I, `r-compass`)
- Every Checkpoint (IV, `r-orienteer`)
- The Right Tool (I, `r-tools`)
- Made to Fit (IV, `r-garment`)
- Preserve the Harvest (II, `r-preserve`)
- A Working Garden (IV, `r-gardenplan`)
- Keep the Beat (II, `r-cpr`)
- Ready, Not Rattled (II, `r-prepared`)
- The Long Way Round (II, `r-transit`)
- Not Finished Yet (III, `r-repairreuse`)
- A Home That Runs (V, `r-household`)

### Communication (+11)
- Open a Door (I, `k-a2`)
- Find Your Words (II, `k-b1`)
- Without Translation (Legendary, `k-c2`)
- Between Worlds (IV, `k-interpret`)
- On the Air (IV, `k-morse20`)
- No Script (III, `k-improv`)
- Bring It Together (III, `k-facilitate`)
- Clear Instructions (II, `k-explain`)
- Make Your Case (II, `k-write`)
- Teach the Room (IV, `k-workshop`)
- Defend the Idea (V, `k-expert`)

### Convergence Core (+5)
- Access for All (V, `x-accessibility`)
- The Witness (IV, `x-documentary`)
- Open Discovery (V, `x-citizenscience`)
- The Exhibition (IV, `x-exhibition`)
- Built Better (IV, `x-rebuild`)

## Consolidation

- **Check Your Sources** (`practical/r-research`) overlaps **Source of Truth** (`intellectual/i-media`), which specifies primary evidence and detection of a misleading claim. Historical completion, claims and trophies remain resolvable; new evidence is required for the new node unless approved as equivalent. No underlying records were deleted.

## Design changes

- Replaced radial scatter with skill bands, discipline lanes and tier columns, fixed gutters and deterministic spacing. Compact cards prioritise names and icons; expanded cards add requirement summaries. Desktop and mobile overview grids, pan, pinch, zoom, keyboard navigation, search, tier grouping and direct related-achievement navigation. Cross-lane and cross-domain references are discoverable in both directions. All links are optional progression hints rather than required unlocks.
- Original pixel inventory sprites expanded with 19 new icons; grayscale textured block backgrounds and tier/earned styling refined. No added third-party game assets.
- Hidden achievements remain masked in cards/search until discovered.

## Account and archive changes (prepared, not enabled)

- Review-only member, evidence, Legacy Archive visibility and catalogue publication switches default off. Real server authorization is separate. Preview hosts cannot initialise the live Supabase project.
- Retain saved IDs, historical catalogue, old progress/key namespaces, awarded titles, claim lookups and showcase/trophy history. New derived awards and new public progress IDs remain gated.
- See [Account transition](../../review/ACCOUNT-TRANSITION.md) and [Catalogue activation](../../review/CATALOGUE-ACTIVATION.md). Both SQL review candidates end in rollback and are outside the migration directory.

## Testing

- Passed local Node catalog tests: all 166 audited, count and IDs, calibration IDs, all links and positions, exact generated bundle, historical ID resolution, saved progress, final title.
- Passed 32 geometry combinations (all eight groups, two modes, two viewports), including additional synthetic nodes per domain.
- Passed access policy fixture matrix (guest, member, verifier, admin, founder), published/legacy compatibility and non-applying SQL checks.
- Passed JS syntax and Git diff checks. No production API requests issued by these tests.
- Local Chromium executable was missing. The first review-branch [GitHub Actions run](https://github.com/epic-tm/Ultimate-Completionist/actions/runs/52015971603) passed all checks, including real desktop/mobile Chromium for all domains, search, progress, legacy save, guest gate and no production requests. All six screenshots were inspected; a follow-up improves the compact mobile starting position and adds a cross-domain link test. The follow-up [Chromium run](https://github.com/epic-tm/Ultimate-Completionist/actions/runs/52016296221) also passed. Its updated compact mobile screenshot shows the skill and discipline labels with the first card. A separate disposable PostgreSQL fixture job was then added; see the latest branch run for both jobs' results.

## Unfinished / merge gates

- Native iPhone Safari remains a separate release check; headless Chromium emulation is not Safari.
- A dedicated PostgreSQL fixture job exercises the checked-in catalogue-addition SQL, role-gate candidate, claim self-review restriction, direct table write rejection and rollback integrity. It deliberately substitutes minimal local auth, quest-save and player ID setup; it cannot establish production schema equivalence.
- Agree the criteria and freeze assessment banks, accepted equivalences, eligibility rules, and verification protocols with Epic. Proof requirements are prospective; no silent invalidation of prior accepted claims.
- Execute staged database tests with fixture users and confirm title award persistence, server-side membership/claim authorization, storage and cross-device integrity. SQL is not applied.
- Production data, main branch and deployed Pages remain untouched. Merge/release only with explicit approval.

## Research and full per-item audit

The machine-readable full [audit](catalogue-audit.json) contains the individual dispositions, before/after fields and source notes; [original version](catalogue-v2-baseline.json) preserves the exact baseline. [Catalogue](../../catalogue-v2.json) contains every proposed requirement and verification method.

Official and standards sources used (43 reference records):

- https://www.worldathletics.org/en/stats/records/certified-roadevents — Running timed distances. Official course measurement and distance standards. Catalogue sub30/sub20/sub17 thresholds are project criteria, not federation rankings.
- https://www.worldathletics.org/en/disciplines/road-running/marathon — p-marathon,p-marathon3. Official marathon distance and race context.
- https://www.swimming.org/swimengland/adult-swimming-awards/ — p-swim100,p-swim1. Swim England distance awards support beginner water-confidence progression.
- https://resources.fina.org/fina/document/2026/02/18/e6815ecc-06d9-4f0b-98e9-4c441cf5e6a3/2026-02-18_World-Aquatics_CR-Final.pdf — p-strokes,p-ocean. World Aquatics stroke/event rules; coach can use safe pool starts.
- https://triathlon.org/agegroup — p-sprinttri,p-triathlon. Official sprint and standard triathlon event distances.
- https://www.ironman.com/stories/intro-triathlon/what-is-a-triathlon — p-halftri,p-iron. IRONMAN distance definitions; rounded 42.2 km displayed by organiser.
- https://everesting.com/rules/ride/ — p-everest. Official full cycling challenge requires 8,848 m elevation gain; solo achievement excludes team and shorter variants.
- https://www.worldcubeassociation.org/regulations/full/ — p-cube,p-cube30,p-cube20,p-cube10,p-cubebld,p-cube-oh. WCA events, competition procedures, averages and blindfold/one-handed rules. Specific speed cutoffs are project criteria.
- https://www.uspa.org/members/licenses/a-license-requirements-and-forms — p-sky. Example recognised independent licence requires formal skill progression and assessment; local governing body rules prevail.
- https://www.un.org/en/about-us/member-states — i-countries, i-map50, i-flags, i-capitals, i-geography. 193 member-state list; combine with observer-state source to define a dated catalogue scope, not a political assertion.
- https://www.un.org/en/about-us/non-member-states — i-countries, i-flags, i-capitals, i-geography. Permanent observer states Holy See and Palestine.
- https://iupac.org/what-we-do/periodic-table-of-elements/ — i-periodic, i-chemistry. Official table basis for element names and symbols, not an official mastery rating.
- https://www.imo-official.org/about/ — i-olympiad, i-math-olympiad-hidden. Official contest format: six tasks, seven points per task, two 4.5-hour days. Simulations must not claim official awards.
- https://www.imo-official.org/regulations/ — i-olympiad, i-math-olympiad-hidden. Competition conditions including time and independent work.
- https://handbook.fide.com/chapter/B022024 — i-otb, i-fide1600, i-fide2000. Official rating definitions and rating period; catalogue cutoffs are proposed proficiency milestones.
- https://handbook.fide.com/ — i-gm. Use official title decision/profile rather than assuming rating confers title.
- https://ioling.org/ — i-linguistic, i-iol. Official past problems and olympiad context; catalogue simulated marks not official awards.
- https://worldpuzzle.org/wp-content/uploads/2026/10/WPC2026_IB_Final.pdf — i-logic, m-spatial, m-spatial-build. Official competition booklet illustrates reproducible puzzle rules. Freeze chosen comparable sets separately.
- https://www.iau.org/IAU/Astronomy-FAQs/Constellations.aspx — i-astronomy, i-celestial. 88 official sky regions; catalogue charts must freeze region outlines and names; no official stick-figure standard.
- https://wespa.org/ — i-scrabble, i-scrabble-expert. International English-language Scrabble rating records and competition rules; proposed 1600 threshold not a formal title.
- https://www.ioling.org/faq/ — i-linguistic, i-iol. Official individual contest guidance and difference between answers and justified solutions; sample selection/scoring availability must be checked.
- https://www.nationalartsstandards.org/content/visual-arts-high-school-proficient — c-art, c-portrait, c-character, c-illustration, c-photo, c-design, c-craft, c-paint, c-sculpt, c-exhibit, c-interface. Primary standards use artistic processes, documented creation, critique, revision and presentation; catalogue rubrics and item counts are local proposals, not official grades.
- https://www.nationalartsstandards.org/content/media-arts-high-school-student-works-creating — c-edit, c-film, c-sound. Authentic project evidence supports process notes, completed media work and reflection; duration and pass rubrics are local proposals, not official standard cutoffs.
- https://teacherhub.abrsm.org/mod/page/view.php?id=2019 — c-piano, c-perform, c-multi, c-sing, c-sightread, c-listen, c-ensemble, c-song, c-improv, c-grade8. ABRSM assessors balance musical pitch, time, tone, phrasing and performance; local simplified rubric is not an official ABRSM score conversion.
- https://www.abrsm.org/en-ie/other-assessments/diplomas/music-performance — c-grade8, c-diploma. Grade 8 is the qualification progression reference; higher diploma follows Grade 8. Equivalent routes require matched benchmark evidence, not self-certification.
- https://www.abrsm.org/sites/default/files/2026-01/ARSM%20Qualification%20Spec%20%282026%29%20%281%29.pdf#page=15 — c-diploma. ARSM explicitly specifies a 30-minute programme after Grade 8; consult current syllabus before using any equivalence.
- https://www.coe.int/en/web/common-european-framework-reference-languages/table-1-%20cefr-3.3-common-reference-levels-global-scale — k-a2, k-b1, k-b2, k-c1, k-c2, k-poly3, k-poly5. Six-level proficiency progression is externally benchmarked; individual catalogue tier assignment and language-count milestones are proposals.
- https://www.coe.int/en/web/education/-/common-european-framework-of-reference-for-languages-learning-teaching-assessment-14 — k-interpret, k-a2, k-b1, k-b2, k-c1, k-c2, k-poly3, k-poly5. Companion Volume covers language mediation, interaction and sign language competence; assess relevant modalities rather than spoken-only skills.
- https://www.itu.int/rec/R-REC-M.1677-1-200910-I — k-morse, k-morsespeed, k-morse20. ITU International Morse character and transmission timing reference; task accuracy thresholds are catalogue-specific.
- https://www.arrl.org/code-transmissions — k-morsespeed, k-morse20. ARRL publishes practice speeds including 15 and 20 WPM; this supports real benchmarks but does not equate catalogue pass to an ARRL award.
- https://www.toastmasters.org/resources/international-speech-contest-judges-guide-and-ballot — k-speech, k-public50, k-improv, k-expert, k-debate. Primary speech evaluator guide informs clarity, structure and delivery criteria; catalogue scoring and audience counts are not Toastmasters rules.
- https://www.w3.org/WAI/WCAG22/quickref/ — k-access, c-interface. Use relevant WCAG criteria for accessibility review; a single guide or prototype test is not a full conformance claim.
- https://www.w3.org/WAI/WCAG22/quickref/ — t-web, t-accessible, x-accessibility. Primary W3C reference for keyboard access, focus, contrast, alternatives and reflow; formal full conformance not claimed.
- https://asvs.owasp.org/ — t-security, t-app, t-maintainer. Primary application security control verification framework; selected relevant requirements and version must be frozen before formal verification.
- https://csrc.nist.gov/pubs/sp/800/218/final — t-release, t-systems, t-maintainer. NIST SSDF specifies secure lifecycle and verification practices; project outcomes are achievement rubric, not official certification.
- https://datatracker.ietf.org/doc/html/rfc9110 — t-api. Primary HTTP methods and status semantics.
- https://www.postgresql.org/docs/current/tutorial-transactions.html — t-database. Primary transaction tutorial, rollback and all-or-nothing behavior.
- https://www.nasa.gov/wp-content/uploads/2024/01/edc-02-let-it-glide-facilitation-guide-glenn-edc-508.pdf#page=10 — t-mechanism, t-cad, t-fabricate, x-invention, x-rebuild. Engineering design process (define, prototype, test, evaluate and improve); project criteria are original, only safe civilian applications.
- https://www.fsai.ie/consumer-advice/food-safety-and-hygiene/cooking-and-reheating — r-meal, r-threecourse, r-safefood, r-preserve, r-banquet. Irish food safety authority cooking and reheating guidance; use the relevant local food safety guidance, safe preparation and temperature controls.
- https://lnt.org/7-principles/ — r-camp, x-expedition. Leave No Trace primary guidance; legal access and planning before outdoor milestones.
- https://www.mountaineering.ie/content/MountainSkills/122 — r-compass, r-navigation, r-orienteer, x-expedition. Primary national training reference for outdoor navigation, hazards, personal equipment and safety; custom assessment is not official Mountain Skills award.
- https://www.phecit.ie/phecc/Education_and_careers/RI_and_courses/Responder_Level_Digital_Certificates.aspx — r-firstaid, r-cpr. Irish statutory regulator and certificate standards; equivalent national qualifications only after verified mapping.
- https://watersafety.ie/lifeguard-syllabus/ — r-water. Water Safety Ireland primary assessment and scope; qualification currency separate from historical achievement credit.
