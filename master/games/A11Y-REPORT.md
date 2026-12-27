# Minigames accessibility refinement

After the first feature commit, audited actual Chromium desktop (1440×900), mobile (390×844) and compact mobile (320px width) screens using axe-core with WCAG 2 A/AA, WCAG 2.1 A/AA, WCAG 2.2 AA and best-practice tags. This is a practical automated and manual review, not certification or physical-device assistive-technology testing.

## Measured change

Initial run: 30 view scans, 8 violation instances. All were two meaningful issues: the server list used a role not allowed on the section element, and explicit accessible names did not include visible row labels or the reaction button's changing visible name.

Fixed:

- Native unordered list and list-item semantics, natural button names with visible text and the selected pressed state; keyboard row focus retained.
- Reaction button name follows its exact visible state; a live guidance message announces start, wait, signal, and false-start feedback. Device and screen-reader timing limitations are explicit.
- Skip-to-main keyboard link and main landmark focus target.
- Morse dot/dash choices include literal symbols plus spoken names; visual target icons include a textual marked-target label and pressed state. Visual country/memory modes explain available text/nonvisual practice alternatives.
- Brightened form placeholders after manual contrast measurement (7.76:1 against the input background).
- Footer standalone link has a 44px minimum touch height; compact mobile card picker switches to five columns so every playing-card target is at least 44×44px even at 320px width.
- Resized/retained the original pixel-bevel aesthetic; no generic dashboard redesign.

**Final result:** 39 axe scans, zero reported violations, 10 keyboard/touch checks passed. Scans covered server browser, selected lobby, flag/map, two memory recall screens, numeric and calendar maths, reaction and target accuracy, typing, mixed/periodic/Morse/article knowledge (including revealed answer), results, history and sources on desktop and mobile, plus 320px compact card pickers. Functional regression: 40 browser checks, zero page errors, including the actual linked Encyclopedia content and all 31 built-in game variants.

## Manual follow-up of axe “incomplete” findings

Axe cannot determine the effects of intentional pixel shadows and the original bitmap stone texture: 499 contrast check instances repeated across the 39 views. Compared the actual CSS foreground/background colors conservatively (ignoring helpful dark shadows, using the brightest stone pixel #2f2f2f). Representative ratios: normal white button 7.23:1, button hover 5.57:1, Play 6.42:1, Play hover 4.61:1, selected mode text 7.72:1, header text over brightest stone 12.17:1, footer text 6.97:1, gold score 9.27:1, muted map note 6.85:1, reaction ready 4.85:1, red card suit 4.88:1, pattern target 6.26:1, typing correct 9.95:1, typing error 6.58:1, target label 5.00:1 and focus border 4.93:1. The original form placeholder was only approximately 4.10:1 and was brightened to the measured 7.76:1.

The remaining six label-content-name-mismatch instances flagged for manual review involve punctuation-only Morse choices or the marked × target. Their accessible names now include the literal visible characters and readable dot/dash or marked-target labels; the active target also exposes its pressed state. These are not reported violations.

Real browser screenshots were re-rendered and visually inspected after fixes (desktop list, mobile lobby, typing with brighter placeholder, compact card picker, all prior gameplay and record views). No horizontal overflow; desktop and mobile lobby Play remains visible within the standard viewport. The compact card picker intentionally scrolls vertically instead of shrinking touch controls.

Limitations: flag/map, pattern/name-face memory and reflex practice are inherently visual; textual alternatives are provided for geography and memory. This does not claim comparable screen-reader reaction measurement, complete nonvisual equivalents, physical iPhone Safari verification, VoiceOver/JAWS/NVDA end-to-end testing or full WCAG compliance.

## Reproduce

From repository root: node master/games/tests/accessibility.cjs. Use AXE_CORE for a local axe.min.js (or install axe-core so require.resolve succeeds), PLAYWRIGHT_MODULE if needed, CHROMIUM for executable path, and SCREENSHOT_DIR for output. Test writes detailed axe-results.json and compact screenshot outside the repository. Browser regression: node master/games/tests/browser.cjs.

## Expanded World Explorer follow-up

After expanding the geography dataset and adding the distinct location-marker mode, repeated the same axe suite with this mode on desktop and mobile. **41 view scans, zero violations, 10 keyboard/touch checks passed.** Marker maps expose a text alternative explaining that the task is visual and direct text-only alternatives to Country clues or Capitals; captions clarify point semantics and geographic grid limitations. Automated incomplete contrast checks remain subject to the same previous manual shadow/texture caveats. Full gameplay regression: 42 checks, zero page errors; targeted geography test also verifies no horizontal overflow. Actual screenshot inspection at 390px confirmed that grid coordinates, highlighted marker and four answer controls remain legible; shortened expanded lobby copy and re-rendered to keep the Play button above the fold.
