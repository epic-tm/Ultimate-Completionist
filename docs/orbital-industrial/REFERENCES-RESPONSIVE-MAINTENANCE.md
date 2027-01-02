# Reference library, responsive requirements and maintenance

## Reference library
Technique references (not permission to copy assets): Super Mario Galaxy (environment/camera and audio), Arknights: Endfield (spatial industrial navigation), Zenless Zone Zero (materials, typography), Warframe (Star Chart), Kirby Air Riders (physical companion), Interstellar (Endurance), Honkai: Star Rail (cinematic spatial motion), Friday Night Funkin’ Hatsune Miku V2 (angular plates/detached outline), Persona 3 Reload (interface motion). Keep actual footage timestamps, source identity, target technique, observed construction vs inference, and side-by-side evidence per experiment in authorized storage. No private link or raw third-party reference media in public repository.

## Responsive requirements
Desktop: expansive layout, scenery unobstructed, clear navigation hierarchy and natural mouse/keyboard interaction. Mobile: portrait-specific camera, safe areas, reachable comfortable touch targets, efficient rendering, no hover dependency, appropriate density. Do not merely scale down desktop. Test physical iPhone Safari, responsive layouts, scrolling, orientation, frame pacing, memory, battery and fallback. Record actual measured devices and distinguish software WebKit/Chromium from real-device results.

## Maintenance
Keep environment state separate from destination state. Configuration and active use remain separate. Maintain component contracts, design/motion tokens, audio manifest, license evidence, regression fixtures and data invariants. Preserve original sources and hashes, describe each change with rationale and reproducible evidence, record failure modes and rollback. No silent replacement of approved assets. Add implementation documentation only when real implementation exists; this is a documentation-only Stage 1 review, not architecture approval or production release.

## Exact existing runtime audit (main 8961b78)
- `portal.js` already owns a persistent gateway canvas and hash routes: menu, #dashboard (reuses quests), #profile, #achievements, #library, #minigames, #study and #handbook. Preserve route URLs, history/popstate, account gates and IDs.
- The achievements same-origin iframe is preloaded as `achievements-v2.html?v=guest-access1`; `refreshProgress/select(domain)` on ready and modifier fallback. Preserve progress refresh and actual domain selection.
- `change` serializes desired/shown state; inactive panes are inert and aria-hidden. Current fade is 320ms out→55ms→320ms in; reduced motion uses 0. Dashboard task/day/scroll/focus restored on nested return and Back. Preserve these semantics while later reviewing motion, not replace router or reload.
- Existing gateway uses 17-depth procedural WebGL monochrome layers, dynamic pixel budget, throttled ~32fps, hidden pause and reduced-motion snapshot. This is not the approved full-colour Galaxy scene. Existing index has the six actual destinations; title is legacy gateway. Maintain exact functionality and isolate proposed shell work.

## Historical Star Chart code audit
[Original pinned script](https://github.com/epic-tm/ultimate_completionist/blob/7c0c71f2820db8ac630300ec6fce03df4bc0fbbf/script.js) (blob prefix 0b313483, 34,928 characters). Historical code establishes implementation, not original rendered screenshot.
- Lines 87–119: initial camera 0.6/ease .12 per frame, 220 stars, radius 22% of minimum viewport.
- Lines 157–174: fixed time increment .016 (frame-dependent historical code), grayscale Canvas transform.
- Lines 189–265: six dashed rings, 260 central hub, five evenly spaced planets, radial links and label only above zoom .95.
- Lines 473–511: cursor-pivot wheel zoom .25–6, explicitly single-touch pan only (not pinch).
- Lines 586–615: planet → 1.6 / tier → 3.4 zoom/re-centre sidepanel.
- The cyan #7FE6FF and transparent panel are superseded by graphite. Recover visual navigation concepts only. Do not copy five-domain IDs, 500-entry catalogue, old localStorage progression, strict gating or FPS-dependent timing. No historical external asset license evidenced. Current seven domains and real IDs/catalogue are authoritative.

## Public primary reference locators (checked 2027-01-02)

- [Warframe — Vor’s Prize guide](https://www.warframe.com/en/news/vors-prize-guide): official description of connected mission nodes and planetary Junctions; topology reference, not approval of strict progression gating for UC.
- [Warframe — Update 39, Isleweaver](https://www.warframe.com/en/patch-notes/psn/39-0-0): official Junction interaction update describes separate selection/entry and completion feedback; useful for distinguishing selection from confirmation.
- [Arknights: Endfield — official video index](https://endfield.gryphline.com/en-us/video): official trailer and operator footage index; locate exact spatial UI reference footage before replicating.
- [Zenless Zone Zero — official site](https://zenless.hoyoverse.com/en-us/main): source locator for visual references, dynamic page not text-inspectable here.
- [Kirby Air Riders — official Nintendo Direct, 19 August 2025](https://www.nintendo.com/us/nintendo-direct/8-19-2025/): official presentation locator for companion/selection reference.
- [Kirby Air Riders — official Nintendo Direct #2, 23 October 2025](https://www.nintendo.com/us/nintendo-direct/10-23-2025/?CD=true): supplemental presentation locator.

The official pages establish reference provenance and certain described game interactions, not the exact visual motion or source construction. Full video playback and frame-level timecode study for these links remain OPEN; do not claim inspected animations from a text description/index. No video or game audio was downloaded.
