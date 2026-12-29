# Incremental interface release — 29 December 2026

This release selects the tested, non-destructive interface improvements from the exact dashboard-layout review commit `a36eac55efa15cf8012e2de96af5b2a1a6d29b13`, based on main `d5dffe136099343aa0fa6873b114f5fa9fc2cba4`. No proposal-only routes, catalogue reports, unapproved sprite packs, or private profile mock-ups are included.

- Native-style advancement window, tabs, shared connectors, dense family trees, navigation/search/pan/zoom and exact owner-created stone texture.
- Ten individually approved original item sprites and all seven primary domain emblems; existing artwork fallback remains for every other achievement. This is an incremental improvement, not a finished all-item remaster.
- Dashboard typography, Today/Plan/Activity layout, local routine times, accessible planning controls and historical heatmap with original data semantics.
- Existing profile layout, social editor, account access and progress preserved. The only profile code differences are the reviewed stable-ID icon bindings.
- Canonical catalogue and progress semantics remain the existing 263 counted achievements. The 470-achievement candidate and its art remain separate for review; no changes to catalogue IDs, user accounts, stored progress, SQL or database permissions.
- No new library content, minigames or unfinished systems released. Guest browsing is retained. The independent database privacy/staging review remains pending.

Exact original font, frame, catalogue and sync hashes are protected by the baseline preservation test. Assets are inventoried in the Java and original art manifests. No music, private profile screenshots or external decoration assets were added.

Review gates: local contracts, real Chromium and WebKit desktop/mobile/landscape snapshots and interaction checks, existing PR SQL fixture/catalogue tests, and main deployment verification after approved release. Browser emulation is not a physical iPhone test.
