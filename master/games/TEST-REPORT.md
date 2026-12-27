# Minigames review verification

## Working scope

Six playable games and 31 built-in challenge variants (plus live self-marked Article recall when the Encyclopedia is present). Each has local Practice, deterministic UTC Daily Challenge, and Unlimited/repeat practice. No multiplayer placeholder or fake players. A local record is **not** formal evidence of mastery; no gameplay writes existing achievement, account, profile or daily progress.

| Game | Playable modes |
|---|---|
| World Explorer | Flags, capitals, highlighted country map, country clues, subdivision-to-country, world geography; 87 countries/flags/maps, 43 subdivisions, 15 geographic facts |
| Memory Arena | Digits, playing cards, visual patterns, fictitious face/name pairs, arrow sequence; normal/challenge lengths, timed study and recall, positional accuracy |
| Maths Rush | Generated arithmetic, logarithmic estimation, algebra, mixed, Gregorian calendar weekday calculation |
| Reflex Lab | 5-trial reaction median with false-start handling, target accuracy, timed target-switching visual tracking, two-target coordination |
| Type Battle | Speed, punctuation-rich accuracy, 60-second endurance, private custom text; live correct-character WPM and accuracy |
| Knowledge Arena | 62 original referenced MCQs across mixed/science/humanities/computing and maths/language and arts; all 118 elements, all 36 letters/digits of Morse code in Challenge; real linked Encyclopedia Article recall when integrated |

All results route toward matching stable achievement IDs and, when loaded, relevant Encyclopedia articles and Handbook guides. The platform does not award achievements from these short practice tasks.

## Tests

- Run from repository root: **node --test master/games/tests/engine.test.js**. 24 tests passed, including every world/maths/memory variant, all question banks, complete element and Morse pools, UTC daily seed repeatability, exhaustive Gregorian weekday formula verification for all dates 1900–2099, scoring and local storage failure/cap validation.
- Run **node master/games/tests/browser.cjs** (requires Playwright and a Chromium executable; set PLAYWRIGHT_MODULE/CHROMIUM if needed). In the review checkout the full standalone browser run completed 39 checks, zero page errors. Every built-in variant was played through using actual UI interactions; correct/wrong numeric paths, false starts, five real reaction measurements, 60-second typing expiry using the browser test clock, custom literal HTML safety, history persistence, shared sound and keyboard focus, mobile gameplay and records navigation all passed. It also checks real article recall if the integrated source module exists.
- Run **node master/games/tests/integration.cjs** after merging actual Encyclopedia files into the review checkout. Two focused browser checks passed against the actual 46-article authored content snapshot (92 recall prompts), on 1440×900 desktop and 390×844 mobile: article-specific direct link, source answer/link, 50% self-marked score and direct achievement links. The data modules were temporarily copied for QA, not included in this feature commit. Re-run against the final combined content before publication.
- Screenshots are written to SCREENSHOT_DIR (default /tmp/uc-games-final); browser tests check zero horizontal overflow at 1440×900 and 390×844. Initial screenshots were reviewed visually: desktop lobby action was too low; mobile list was too tall and third footer action compressed badly. Refined header/menu density, integer sprite scaling, subtler stone texture, removed redundant mobile configure button and moved multiplayer notice below Play. Re-rendered and inspected all six game screens, server list, mobile lobby, extras and records. Primary desktop/mobile Play control is visible above fold. Real Safari/device keyboard latency or OS accessibility tooling has not been tested.

## Security / release

No Supabase or production API imports, database changes, account migrations, fake multiplayer/rankings, unverified credential handling or production deploy. uc.master.games.v1 is an isolated browser-local result history capped at 180. No custom text, typed recall answer or identity data persisted. Static text is rendered through text nodes; even malicious custom typing text stays literal. Browser scores remain user-editable and are unsuitable for competitive verification. See SOURCES.md for data scope, device limits and license details.

## Accessibility follow-up

See A11Y-REPORT.md. Final combined-code run against actual Encyclopedia/Handbook modules: 40 browser checks, zero page errors. The accessibility follow-up completed 39 axe scans with zero reported violations and 10 keyboard/touch checks. Fixed the native list role, button names, live reaction guidance, skip navigation, placeholder contrast and compact-width card targets. Automated incomplete findings due to the visual texture/shadows/punctuation were manually reviewed; assistive technology on physical devices remains untested.
