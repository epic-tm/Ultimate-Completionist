# Candidate achievement–Handbook coverage review

Reviewed actual content of the 59 Handbook pathways and 46 Encyclopedia articles exported by knowledge `content.js` version `2026-12-28.1`, not only titles or related baseline achievement IDs.

**29 candidate achievements: 2 direct-core, 16 partial, 11 missing.** A direct-core guide gives real instruction for the skill and may be linked as its current practice pathway. Neither is yet a complete candidate-specific verification guide. Partial and missing entries have no primary guide assignment. Related material may be offered under “Foundations/related reading”, never as a complete guide.

The count of 59 existing Handbook guides and the published 263 achievements remains unchanged. This mapping extends review navigation only, not production catalogue or verification.

| Candidate | Coverage | Primary guide (if genuine) | Specific gap |
|---|---|---|---|
| Find Your Stroke (`p-row2k`) | missing | None | Erg setup, coached leg–body–arm sequencing, safe technique, pace and 2,000 m benchmark. |
| Long Pull (`p-row10k`) | missing | None | Progressive erg distance, technique under fatigue, pacing and hydration; safe continuous 10,000 m. |
| Against the Current (`p-rowhalf`) | missing | None | Long-distance preparation, pacing, safe hydration, event/ergometer verification and stop conditions. |
| Four Currents (`p-medley400`) | partial | None | No full medley stroke order, transition legality, 100 m per stroke or 400 m assessment progression. |
| Listen Closely (`m-spoken30`) | partial | None | No one-pass auditory presentation, paced one digit per second, or auditory-to-mnemonic encoding progression. |
| Echo Chamber (`m-spoken60`) | partial | None | Need graduated auditory length and two new independently generated timed attempts; no replay or notes. |
| Pattern Keeper (`m-pattern`) | partial | None | No sequential 5×5 binary grid encoding method, balanced pattern generator or ordered exact-grid scoring. |
| Running Total (`m-signedsum`) | partial | None | No spoken/paced eight-item signed running totals with negative-number handling and exact score protocol. |
| Where Water Goes (`i-watersheds`) | missing | None | Contour interpretation, drainage divides, downstream flow and basin-boundary marking are absent. |
| The Endpoint (`i-titration`) | partial | None | No specific titration apparatus, endpoint/concordance explanation, concentration worked examples or teacher-assessed safe technique. |
| Bending Light (`i-optics`) | missing | None | Geometric rays, image formation, wave diffraction/interference, varied worked problems and marking criteria. |
| Against the Odds (`i-probability`) | partial | None | Combinations, expected value and a progressively varied probability assessment are not covered by the guide. |
| Imprint (`c-print`) | missing | None | Positive/negative matrix design, reversed image planning, safe soft-cut technique, inking/proofs and consistent edition. |
| Panel by Panel (`c-comic`) | partial | None | Sequential panels, panel transitions, staging, character continuity and reader test are absent. |
| Set in Type (`c-editorial`) | partial | None | Multi-page editorial grids, typographic styles, captions, running elements and print/export quality checks. |
| New Voice (`c-arrange`) | direct-core | `skill.composition` | A dedicated instrumentation-transfer worked example and independent score/render comparison would strengthen the candidate-specific assessment. |
| Parallel Paths (`t-version`) | partial | None | No hands-on branch divergence, merge conflict, independent behaviour checks or recovery exercise. |
| Trust but Verify (`t-test`) | direct-core | `skill.programming` | The proposed milestone’s deliberately injected three-fault exercise and structured failure-path grading remain missing. |
| Layers of the Land (`t-gis`) | missing | None | Layer loading, coordinate-reference-system choice, spatial query, reproducible processing and labelled map export. |
| Cells at Work (`t-spreadsheet`) | partial | None | Spreadsheet-specific cells, formulas, validation, erroneous paste detection, reconciliation checks and testing input variants. |
| Road Ready (`r-carcare`) | missing | None | Owner manual interpretation, safe stationary tyres/lights/visibility/fluid/warning checks and professional escalation. |
| Stop the Leak (`r-waterstop`) | missing | None | Identify correct water isolation control on a disconnected/safe fixture, contain simulated water and refer unsafe issues. |
| Keys to the Kingdom (`r-accountcare`) | partial | None | No demo account credential-manager workflow, MFA/passkey enrolment, independent recovery route or simulated lockout. |
| Cold Chain (`r-foodcontrol`) | partial | None | No assessed course/provider route or simulated calibrated temperature-log assessment; this guide cannot award certification. |
| Mend the Bridge (`k-mediation`) | partial | None | Neutral third-party role boundaries, confidentiality, voluntary outcome and structured independent observation need a distinct supervised mediation roleplay. |
| Cut to the Point (`k-briefing`) | partial | None | No timed unfamiliar 700–1,200-word source preparation, three-minute synthesis or unsupported-claim scoring. |
| Better Together (`k-feedback`) | partial | None | No specific artifact-feedback protocol, actionable revision and independent before/after improvement criteria on two independent consenting learners. |
| Field Guide (`x-fieldguide`) | missing | None | Species selection and identification, safe observation, diagnostic illustration, reference cross-check and independent user field-guide test. |
| The Archivist (`x-oralarchive`) | missing | None | Consent scope, interview rights, accurate summaries/transcripts, descriptive metadata, preservation copies, fixity and searchable finding aid. |

## Machine-readable integration contract

`master/knowledge/candidate-guide-map.js` exports `candidateGuideCoverage` and `getCandidateGuideCoverage(id)`. The lookup accepts a bare catalogue ID or `domain/id`. Full metadata and totals are in `docs/master/candidate-guide-mapping.json`. All 29 candidates have explicit coverage; no unresolved guide/article IDs were invented.

Use `guideId` for direct-core links only and show its candidate-specific gap. For `partial` or `missing`, respond with an honest “Guide not written yet” / “Foundation material available” state, plus explicitly labelled related guides/articles. Proposed future guide IDs in `next` are backlog suggestions, not actual links.

Achievement backlink: `../atlas.html?achievement=` + `encodeURIComponent(domain + "/" + id)` from the knowledge directory. Direct route from atlas to knowledge: `master/knowledge/index.html?mode=handbook&achievement=domain%2Fid` (parent review fixture router handles navigation).

## Prioritized expansion

1. **High-reuse guides:** indoor rowing across all three new distances, auditory/visual sequence and signed-sum training, medley swimming, Git branch/conflict/recovery, analytical chemistry and spreadsheet modelling. These fill concrete learning gaps and support related released criteria.
2. **Targeted assessment extensions:** independent software-test fault fixtures, original musical arrangement, conditional/combinatorial/expected-value probability, source briefing and constructive peer feedback.
3. **New skill-specific pathways:** physical geography/contours/watersheds and GIS, optics, relief printmaking, sequential art, editorial publishing, vehicle safety checks, safe mock-up water isolation, privacy-safe digital account care, food-safety course preparation and supervised mediation.
4. **Authentic integrated project manuals:** field-guide construction and consented oral archive. Preserve safe field practice, licensing, confidentiality, metadata and accessibility, rather than assigning a generic project template as complete instruction.

Verify links using `node tests/candidate-guide-map.test.mjs /path/to/knowledge/content.js` in the separate achievement checkout, or without arguments after integration. The checker validates exact candidate ID coverage, schema parity, status semantics and real guide/article IDs.

No guide content, data migration, production credentials or account state was changed in this mapping pass.
