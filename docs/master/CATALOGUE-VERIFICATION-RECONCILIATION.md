# Frozen verification reconciliation — review-only correction

## Finding

The original 18 counted review refinements were intended to clarify verification. The preview code replaces an achievement's entire `verification` string when a refinement exists; several brief replacements inadvertently omitted specific mandatory requirements from the 263-record baseline, changed an actual elapsed limit, or conflicted with the separately developed Assessment Workbench. This was an actual review-detail inconsistency, not a production database change.

At integrated base `589a85b2288311c649cd46947210f5b66796cb62`, there are 263 released counted IDs, 29 proposed additions and 292 only in the isolated review fixture. This correction reconciles all **18 verification refinements**. The separate derived-title review note is unchanged and not counted as an achievement or verification override. No new milestone, removed milestone, renamed ID, tier change, hidden reveal, or production mutation.

## Approach

The exact full baseline verification for each affected ID is preserved as the **literal prefix** of the reconciled preview verification. Only compatible clarifications are appended. Any substantive revision of a frozen threshold must be a future deliberately approved catalogue version, not a wording edit. The review JS payload and canonical audit JSON remain structurally identical. The detail script cache version advances to v3.

| Record | Restored or explicitly preserved mandatory condition |
|---|---|
| p-run5 | Official organised-event finish or independently measured continuous 5 km; event walking allowed, continuous-run path requires no walking. Document which path. |
| p-reflex | Two sessions, each ≥30 valid trials and median strictly <180 ms; pre-register calibrated latency, apparatus, random foreperiods and anticipation rejection before collecting evidence. Unknown hardware latency is practice only; report IQR and device conditions. |
| p-darts | Three triple-20 darts in one visit, regulation distance and board, no touching between throws. Safe venue and witness retained. |
| p-splits | Three independent controlled demonstrations, straight legs, pelvis and appropriate hip alignment. No external force or pain. |
| m-digits | Five-minute memorisation AND **five-minute recall**, exact 100 digits, leading zeros and repeats valid. Earlier ten-minute override withdrawn. |
| m-calendar | 30 distinct Gregorian dates, 1900–2099; at least five dates fall in leap years; all correct in ten minutes, unaided. Redraw whole sample to meet the conditional spread; independent calendar check. |
| i-countries | Frozen roster of 193 UN member countries + two observer entries, all 195 correct, unaided map with microstate coverage. Accepted naming and licensing frozen. |
| i-capitals | All 195 correct, independently shuffled, fixed answer key and unaided. Predeclare variants and multiple/disputed seats. |
| i-physics | Official released unseen upper-secondary paper or equivalent full blueprint, every required category, permitted aids and at least 80% independently marked. |
| i-math | At least 80% overall and **at least half the marks in each named area**, original unseen marking scheme and permitted aids. |
| c-art | Original defined four 0–2 rubric dimensions, ≥5/8 and no zero, independent qualified assessment. Dated process and affordable materials accepted. |
| c-song | Original defined four 0–2 rubric dimensions, ≥5/8 and no zero, original authorship and lawful material. No protected reconstructed works. |
| t-program | Run/explain original source, at least five fresh ordinary/boundary/invalid input cases. Use disposable inputs. |
| t-app | Create/read/edit, validation, persistence **after restart**, keyboard and **failure/recovery** case, reproducible running source. Clean install and relevant authorization also checked. |
| r-firstaid | Recognised qualification plus theory/practical assessment evidence; historical award survives expiry, no current authorization implied. Redacted evidence and dated status. |
| k-a2 | Every relevant skill reaches A2, recognized assessment or qualified examiner, predeclared descriptor/tasks, additional language outside declared primary languages, signed language equivalents. |
| k-b2 | Every relevant skill reaches B2 and the same additional-language/assessment definition. Appropriate modalities and privacy. |
| k-public50 | 50+ actual live audience, original five 0–2 rubric dimensions, ≥6/10 and no zero. No view-count proxy; consented organizer or witness confirms attendance. |

The corrections preserve the user's earlier calibration and original criteria rather than inventing new thresholds. [CEFR reference framework](https://www.coe.int/en/web/common-european-framework-reference-languages/introduction-and-context) and [Companion Volume](https://www.coe.int/en/web/education/-/common-european-framework-of-reference-for-languages-learning-teaching-assessment-14) validate modality-appropriate descriptors, but UC's all-skill rule is the existing catalogue rule, not a Council of Europe universal test guarantee. [PHECC official course directory](https://www.phecit.ie/PHECC/Education_and_careers/Recognised_institutions_and_courses/FAR.aspx) confirms the practical qualification path; expiry is not retroactive revocation of a historical accomplishment. [UN member](https://www.un.org/en/about-us/member-states) and [observer](https://www.un.org/en/about-us/non-member-states) lists underpin fixed-country scope, and [US Naval Observatory Gregorian leap-year reference](https://aa.usno.navy.mil/faq/leap_years) supplies the calendar facts. The 30 date/5 leap-year, five-minute memory, reaction and school pass thresholds are UC-defined frozen criteria, not claims about externally certified standards. [W3C WCAG conformance](https://www.w3.org/WAI/WCAG22/Understanding/conformance) distinguishes manual/human and automated evaluation; preserve keyboard criteria.

The review notes intentionally do not declare a new standard from an external source. Source links are for current method/context; no copied protected examination questions, scoring tables, artwork or music.

## Validation

- `node tests/catalogue-verification-reconciliation.test.cjs` enforces all 18 untouched baseline text prefixes, exact audit/payload parity, known numerical and condition terms, six matching actual versioned workbench protocols, and unchanged 263/292 counts.
- `node tests/master-achievement.test.cjs`, `node tests/catalogue.test.cjs`, `node tests/candidate-quality-review.test.cjs` protect review isolation, historical IDs, graph geometry, private data and candidate review parity.
- `tests/catalogue-verification-reconciliation.browser.cjs` verifies every affected public achievement detail against the actual local atlas, at both 1440×900 and 390×844, with real benchmark links and navigations for memory, reaction and art; no production requests. Hidden records are not included or exposed.

This change remains review-only. Verified award logic, account data, official thresholds and main are unchanged; no old achievement is revoked.
