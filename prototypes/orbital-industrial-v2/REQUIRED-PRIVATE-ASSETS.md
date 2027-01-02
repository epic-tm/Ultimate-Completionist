# Exact private runtime assembly and validation

This branch is **source-only**, not a deployable public site. It contains the eleven byte-exact files from the independently accepted optimized-opening code-only archive, plus isolated test and reference documentation. The prior live-opening candidate is preserved at commit `54758f34d1ee3c4869f379ea9449353a32ed5042`; only the sanitized Bridge template and two assembly documents change in this update. The actual owner-private review runtime is retained separately and is not included or linked here.

Restore absent assets only from authorized local exact originals. Do not fetch replacement art or music, publish the full private runtime or copy account data. The sole eligible audio source is the eleven original uploads in the owner's Dot usage limits conversation, excluding later duplicates. Public reuse permission remains unverified. The exact Bridge.html includes three original procedural textures removed from Bridge.template.html. Restore the exact permitted private source; the three removed slot hashes are in README.md. Do not treat the template as the complete bridge.

| Required relative path (absent from public code) | Bytes | SHA-256 |
|---|---:|---|
| `Bridge.html` | 2468697 | `e4f7ff3bce4941f1f722d85853665e7208c3965d0dbf2837e5c7820eab09cf01` |
| `Warp-Opening.mp4` | 1113419 | `ec38b04fe18bfd5fe66a54881f9b56629f054e84b82e7258b086aa2e5ed506b1` |
| `Warp-Opening.webm` | 972392 | `80af19c86d7809231f04a56ffea316481e19033c6d14ff4e8ddbccf3fc3f8a95` |
| `art/title-logo.png` | 1274976 | `2e9a810d38087ffc5f00847b039b19980eb7ea353a89bf3137ce5fc00e17e462` |
| `art/standard-frame.png` | 491 | `457ff80d6131aeb2d70b6f0652cb2cfe560f57e28040a20597f63903f98d5dec` |
| `art/physical-root.png` | 296 | `a989bef0931f108798688f3e9c714fd5452a1ec7a9031901105c8d2428d5a4f5` |
| `audio/PRIVATE-original-audio-data.js` | 6676532 | `4443950b887720f8574e6d0c1a78f003a36a62f607c62d7c9f33f4af63087d42` |
| `fonts/Barlow-OFL.txt` | 4377 | `186d750eb496a4c17a76385f82be6aea2ac1cf2de074a811d63786cf374ea73f` |
| `fonts/BarlowCondensed-ExtraBoldItalic.ttf` | 113004 | `331783dae9ec0c398f4d32c9fd5a56d4c602caa0c1628c2b9cbfe93f48eb68c9` |
| `fonts/IBM-Plex-Sans-OFL.txt` | 4456 | `7e6b2818edbd8f6a01ae80641cc8f16a51080d08fb4e532be3a0b6f74adb07da` |
| `fonts/NotoSans-OFL.txt` | 4396 | `cee9892f9f0cc8fe882c9e9537ee6a89621d86ee7ceaf70b02e2b2b1c25c061a` |
| `fonts/body.woff` | 1191924 | `3b7436cb228d5ca6cde407b3d1dede7b5dc7c415a32680493c60017e515eb08c` |
| `fonts/plex-bold.woff` | 101036 | `cff4cddef5b6a9d3052593673589afd5de0a797fe509afe1e1b312e989d369e4` |
| `fonts/plex-regular.woff` | 102988 | `d79ba3f015c49c455c5ae6eef0f694834e9a9847a7a457d11187fd93dd2e9e11` |

Source-only archive SHA-256 `778e69d523313349cfc13f72ad33b3a7296c8463a2c1565d7617ad6f730f06a4`; its UTF-8 payload SHA-256 `dd2010ee0487cf4d55c7c87cc8020fa19b2bf9ebbe39c3fee679d38f7a9cb8d1`. Independently accepted exact private runtime SHA-256 `064e04af161b9945b28e754b65f6b18e285167237934b27b189f3595823f26ea`; runtime file manifest SHA-256 `282d9633d1b35df079536620bfc1ed9ce47576fafbf517a987e5ab1076bb1fec`. No private runtime archive, media bodies or original visual/audio bytes in this review branch. Both opening files are silent encodes of authored procedural shader frames, not external media.

## Reproduction and tests

After separately obtaining and restoring all required authorized private files with the exact relative directory layout above, serve the local directory using a local-only HTTP server. The included Python tests use Playwright WebKit and launch their own ephemeral loopback server and output screenshots/JSON into local `evidence/`; never publish those screenshots or any private state. Use an appropriately provisioned WebKit environment. Tests require complete private runtime and are not runnable against source-only branch alone.

- `python actual_v2_test.py` — desktop, 390px mobile, 320px narrow, landscape; all six destinations, focus and return camera gates, actual audio continuity and reduced-motion behavior. Optional `--viewport mobile` for one.
- `python title_contrast_test.py` — mobile 390px/320px title Start contrast geometry and keyboard gesture checks.

Prior accepted exact runtime (unchanged non-Bridge source): 24/24 destination interactions in four actual WPE WebKit viewports, 48/48 actual focus/return gates, targeted contrast 390/320 passed, all 21 private runtime manifest entries matched. These are software-rendered browser tests, not physical iPhone Safari evidence. The prior live-shader nominal 2.9-second opening took approximately 8–34 seconds in software-rendered runs. The optimized owner-private variant was independently accepted with all 23 private files exact, actual active WebM playback 2.93–2.95 seconds on all four tested viewports, same persistent scene, four native route smoke checks and reduced-motion skip. WebM default is capability-based; H264 fallback stalled in WPE, and real physical Safari support/timing remain unverified. Timing is proven on tested software-rendered WebM only. The prior full-route and contrast test sources remain preserved; no claim that the full suite was rerun for the optimized variant. Other open gates: physical mobile GPU/memory/battery testing; actual Endurance model and verified underlying permission (omitted, no substitute); profile avatar unavailable in private fixture; owner visual approval; release/production route integration. No production writes or changes. Current main stays untouched.

[Reference evidence](REFERENCE-EVIDENCE.md) documents exact private recording measurements and public visual references without embedding any footage or images. V1 source and Stage 1 documentation are retained unchanged in branch ancestry.
