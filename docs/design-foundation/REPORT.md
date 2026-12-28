# Stage 1 — authentic responsive design foundation

**Review-only.** Prepared on 28 December 2026 after the owner confirmed the roadmap and requested authentic Minecraft Java fidelity. Review branch is based on current main `d5dffe136099343aa0fa6873b114f5fa9fc2cba4`. No main/production/data writes or new awards.

## Demonstrated components

The gallery is a real interactive local static site (see [preview instructions](../../review/design-foundation/README.md)), not a rendered mock-up. No existing application code was replaced. The approved visual direction is demonstrated with 70 hash-verified Java asset files (one converted font and one non-musical click included), 99 hash-inventoried existing project assets, exact Epic stone (SHA256 `66ba9284384aaa0a88b761443d01fcc40a2c72374ca47d4cce20b6d4888251d9`) and four existing approved frame images.

| Component | Working visual proof | Scope limit |
|---|---|---|
| Menu / settings | Existing logo + monochrome original gateway; actual Java options/button sprites and font; theme, sound-on/off, volume, reduced motion, hover/press/focus/disabled states, real sample toast | Browser/device performance still requires staging validation |
| Advancements | Eight views (seven domains + connected circular overview sample); 15 connected Physical nodes, four per other domain, 31 overview nodes incl. final and convergence; upright frames, actual tab/window, exact stone, shared right-angle lines; pan/zoom, real pinch, fit, search, detail, guide preview | Not the full catalogue, no approval or award changes |
| Library / Recall | Chiseled shelves, six labelled previous review excerpts, searchable books, responsive spreads/single page, resume and save, question/reveal and Forgot/Remembered | Not full pathways, no FSRS/real learning history |
| Minigames | Actual Java dark server-selection list, focus/selector, lobby, playable three-capital self-marked practice | Other lobbies honest visual states; no online users, real ranking, multiplayer or persistent record |
| Dailies | Local-time phases, routine checks and reorder, separate Streaks, example settings, one-click direct Physics/Recall navigation | No real day reset/synchronisation/persistence |
| Profile | Full-width synthetic profile; overlapping avatar/namecard, status, compact bio with safe expansion, clickable radar with percentages, mobile collapsible counts, private heatmap, Hall of Fame chosen showcases, original decoration picker and public-layout preview | No real account data, no actual role enforcement; no third-party decorations added, real profile untouched |
| Administration | Simple role/content/evidence queue component styles | Explicit visual fixture, no real privileges or service |

## Reference comparison and refinements

- Selected Java 1.20.4 title/menu references guided actual gray nine-slice button textures and centered proportions. Existing name/logo/gateway are preserved, not rebranded. Actual source font is generated from exact bitmap pixels; fallback only for missing glyphs/extended languages.
- Selected Java advancement screenshot guided silver window and tabs above it; existing owner stone tile is not recoloured or replaced. Sample progress nodes remain native pixels and visible at default 100% zoom. Overview fit illustrates scope, not primary navigation. Connected layout is a Stage 1 **sample**, not a claim that the 536 proposals are approved.
- Server-list selected-row white border, dark dirt texture, icon, honest mode state and back/play footer follow the Java reference. Removed duplicate inner title; expanded the viewport for desktop and phone. No false matchmaking.
- Books use the real chiseled shelf/book/parchment texture, separate large selectable covers; revised contrast and toolbar after actual browser inspection. Keep learning body typography comfortable.
- Dailies removed duplicate internal headings, use authentic checkboxes and simple phase tabs; focus does not jump under the sticky header.
- Profile follows Epic's approved near-full-screen layout, with actual reference-compatible namecard/avatar overlap, progress bar, domain list/radar right on desktop, mobile one column. Actual user imagery or member records were not copied: original neutral banner and explicitly synthetic fixture. Long bio compact preview is capped, full view independently scrollable, and demonstrates safe local-image formatting; no external images or arbitrary HTML accepted in the proof. Public preview hides personal heatmap and edit controls; this is a visual illustration, not server permission verification.

Detailed asset provenance: [Java manifest](../../review/design-foundation/assets/java-1.20.4/manifest.json), [project manifest](../../review/design-foundation/project-assets/manifest.json), [design specification](../specification/09-design.md). The owner stated broad Minecraft asset permission in direct response to public-use scope and selected Java 1.20.4; not an independent legal review. Existing 82 unique Discord decoration choices and the external 637-item gallery are noted in the decision register: public display rights are not verified; **no catalogue copying or mass new hotlinks**. No music, private profile art or third-party asset pack included.

## Test evidence

Independent Chromium evidence in the browser-results file and screenshots. Component-specific deep interaction tests covered all tabs, keyboard pan, drag and CDP pinch, book page-turn/save/reveal/Recall, local game selection and complete practice, phase/reordering and cross-links, long biography/editor, public/owner visual state and local-only decorations. Tested desktop 1440×900, phone 390×844, landscape 844×390 and narrow 320×640/740. The site does not write localStorage, use external requests or modify the published achievement data. Physical iPhone Safari remains untested.

Run `python tests/design-foundation-assets.py`; then `CHROMIUM_PATH=/path/to/chromium AXE_PATH=/path/to/axe.min.js python tests/design-foundation-browser.py`. CI runs both Chromium and WebKit with axe, plus existing catalogue, access transition and layout tests. The visual reference proof remains a human approval gate independent of CI.

## Next gate, not implemented yet

Stage 2 requires separate authorisation, authorised staging environment and fixture/backups. Prior Stage 0 security finding: public profile contract insufficiently filters private health/study/manual numeric fields. A staged narrow privacy correction and negative tests are a priority; no function was invoked against real member rows and no schema or policy write performed. Continue versioned storage/IDs, privacy and concurrency, account/invite/test workflows, then Stage 3 reviewed catalogue/ranking. Only after owner approves this interactive component foundation should it be applied to existing pages.

See [permanent specification](../specification/README.md) and [decisions](../specification/DECISIONS.md). Major systems, migrations and any production rollout remain separate review stages.

### Latest independent local verification

Final local Chromium 131 run: 34 viewport/route combinations plus complete interaction assertions across desktop, portrait, landscape and narrow viewports; 64 screenshots from the test harness, no uncaught JavaScript errors, external requests, HTTP failures, horizontal overflow, broken images, unexpected localStorage writes or WCAG 2.0/2.1 A/AA axe violations in the scanned baseline views. Sample readiness elapsed 238–527 ms (median 334 ms), measured locally with cached loopback assets, not a physical-device performance result. Original catalogue/access/layout suites passed. Exact asset and project-art hash checks passed.

Two silent 13.33-second actual browser walkthroughs captured 80 frames each at 6 fps. With the compatible SwiftShader software-WebGL libraries installed, the original animated gateway was visible in both desktop and mobile recording contexts (not hidden). This is not a physical Safari performance claim. The click is the hash-verified Java non-musical 0.280 s mono effect; recording remains silent.

Axe cannot fully establish all textured contrast or physical touch usability; the Library texture contrast was separately checked and refined. Remote WebKit and CI evidence is separate from the local run; verify the exact review commit's GitHub Actions outcome. Any test failures before passing were corrected (including aria-pressed boolean state and gesture click suppression timing) rather than ignored.
