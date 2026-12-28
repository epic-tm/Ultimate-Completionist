# World Explorer · Capital recall (review)

**A distinct retrieval skill, not another badge.** The previous game offered capital recognition from four or six options; the flag benchmark already offered typed answers, so this extension adds one meaningful new variant instead of duplicating flag free recall. Capital recall asks for the city or district name from memory, using all 195 existing role-qualified prompts. Enter or submit an answer; Skip & reveal counts as an incorrect recall. Immediate feedback shows the expected spelling, the learner's response and the original source-backed explanation, with alternate spellings and links in an expandable references panel. Normal and Challenge fixed rounds are 10 and 12 prompts; both draw from the complete roster. Practice, UTC Daily and Unlimited all work through the actual existing session engine. No award or mastery inference.

## Data, evidence and records

- 195 canonical prompt/answer/source records unchanged; 51 distinct accepted alternate spellings across 47 entries, all 246 normalized names unique. Names use exact matching after Latin accent, case, punctuation and whitespace normalization; no fuzzy scoring or city-role conflation. Neither a different capital seat nor an old/announced future capital is silently accepted. Unlisted spellings can miss.
- Source review: existing UN DESA WUP 2025, File 20 (CC BY 3.0 IGO, already attributed); UNGEGN city details, same-place Romanization statements from the U.S. Board on Geographic Names, UNTERM and Sri Lanka official sources. The detailed whitelist and explicitly rejected capital role cases are in [World Explorer data/provenance](../../master/games/WORLD-EXPLORER-DATA.md#capital-recall--exact-free-response-practice-review-28-december-2026). Geopolitical qualifications are kept, not adjudicated.
- No changes to the earlier 195-entry data, catalogue IDs, achievement requirements, verified-protocol keys or account/progress storage. Old World Explorer Daily sequences are locked against SHA-256 traces from the pre-change baseline (7 variants × 2 levels × 12 questions including exact prompts/answers/choices). Capital recall has its own versioned Daily seed and browser-local record category (`world-195-capital-recall-v1`). Typed text is not retained in result storage or transmitted; only the same summary schema as other local minigames is saved. Unlimited sessions under ten answers are practice-only. Browser data is not verified evidence; no global or competitive score, online player or rank is asserted.

## Actual screenshots and refinement

The first 1440×900/390×844 captures showed the Play button below the initial viewport due to redundant mode instructions, and showed the Next button below the correction after the disabled form consumed space. The second version shortens the lobby copy, moves optional mode/history notes under Play, replaces the form with compact feedback after answer and nests supplementary spellings/sources in a keyboard-operable disclosure. Updated progress shows the result immediately. Actual WebKit rendering also exposed a coloured native disclosure emoji; replaced it with a restrained CSS triangle, then re-rendered. The final Play and representative corrected Next button both fit in the initial 1440×900 and 390×844 viewports in Chromium and WebKit. 320×664 has no horizontal overflow with the longer feedback vertically scrollable. The compact correction captures show the actual full page, not a rescaled mockup. Synthetic QA timestamps/answers/results, not the user’s progress.

| View | Chromium desktop | Chromium mobile | WebKit desktop | WebKit mobile |
|---|---|---|---|---|
| Lobby | [Open](screenshots/games/capital-recall/chromium-desktop-lobby.webp) | [Open](screenshots/games/capital-recall/chromium-mobile-lobby.webp) | [Open](screenshots/games/capital-recall/webkit-desktop-lobby.webp) | [Open](screenshots/games/capital-recall/webkit-mobile-lobby.webp) |
| Typed prompt | [Open](screenshots/games/capital-recall/chromium-desktop-prompt.webp) | [Open](screenshots/games/capital-recall/chromium-mobile-prompt.webp) | [Open](screenshots/games/capital-recall/webkit-desktop-prompt.webp) | [Open](screenshots/games/capital-recall/webkit-mobile-prompt.webp) |
| Role-specific corrected alias | [Open](screenshots/games/capital-recall/chromium-desktop-correction.webp) | [Open](screenshots/games/capital-recall/chromium-mobile-correction.webp) | [Open](screenshots/games/capital-recall/webkit-desktop-correction.webp) | [Open](screenshots/games/capital-recall/webkit-mobile-correction.webp) |
| Local result, 10/12 correct | [Open](screenshots/games/capital-recall/chromium-desktop-result.webp) | [Open](screenshots/games/capital-recall/chromium-mobile-result.webp) | [Open](screenshots/games/capital-recall/webkit-desktop-result.webp) | [Open](screenshots/games/capital-recall/webkit-mobile-result.webp) |

- 390px mobile deliberate non-match: [Chromium](screenshots/games/capital-recall/chromium-mobile-miss.webp) / [WebKit](screenshots/games/capital-recall/webkit-mobile-miss.webp).
- 320px compact role correction, actual full-page capture: [Chromium](screenshots/games/capital-recall/chromium-compact-correction.webp) / [WebKit](screenshots/games/capital-recall/webkit-compact-correction.webp).
- Existing pixel fonts and artwork only; no new third-party graphics or sounds. Lossless WebP encodings of actual browser captures; 20 selected screenshots.

## Reproduction

```sh
node --test master/games/tests/engine.test.js
CHROMIUM=/path/to/chromium AXE_CORE=/path/to/axe.min.js SCREENSHOT_DIR=/tmp/capital-recall node master/games/tests/capital-recall-browser.cjs
CAPITAL_ENGINE=webkit SCREENSHOT_DIR=/tmp/capital-recall node master/games/tests/capital-recall-browser.cjs
```

The focused browser script serves the actual review root locally, navigates the real lobby and performs 12-task Daily with miss/skip and 83.3% result, 10-task Practice, Unlimited early/eligible finish, reload/repeat and previous score isolation, source disclosure, 10 distinct hard role/alias cases per desktop and mobile viewport, and 320px compact alias/validation/focus/touch checks. Both engines pass locally (24 actual captures in total), no external traffic or JS errors; eight Chromium axe scans zero violations. This is a desktop headless Chromium and real WPE WebKit engine smoke at emulated sizes, not physical iPhone Safari or a full manual accessibility certification. Unit suite: 36/36, including an exhaustive 390 generated capital prompts and comparison against every normalized canonical/alternate name for role/ambiguity mistakes, all source allowlist entries, previous seeds and record invariants.

Regression checks also passed: the complete pre-existing minigame browser suite now covers the new typed variant (45 checks, 0 JS errors); broader accessibility suite 45 axe scans with 0 violations plus 10 keyboard checks (manual axe review findings still require human verification); six expanded-world regression checks including all 195 flags decoded and existing 87/195-edition history preserved.

**Remaining:** integrated root CI, physical mobile typing/accessibility, future toponym updates and independently supervised capital evidence protocol. Recognise-only and typed game results remain practice; preserve all historical account achievements and progress. No deployment, production mutation or public verification performed by this feature branch.
