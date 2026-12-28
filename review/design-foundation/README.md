# Ultimate Completionist — Stage 1 design foundation review

Private-data-free, static, isolated interaction gallery. **Not the production application**; no account, database, saved records, verification, published catalogue, ranking, FSRS or multi-user game changes. The owner authorised this stage to establish an authentic Minecraft Java 1.20.4 design system before replacing existing pages.

## Preview

From this repository root:

```sh
python3 -m http.server 8788 --bind 127.0.0.1
```

Open <http://127.0.0.1:8788/review/design-foundation/index.html>. Every view is selectable from the menu, or use `?view=advancements`, `library`, `games`, `dailies`, `profile`, `settings`, `states`, `admin`, or `about`. No dependencies/CDN required at runtime. The gallery also works beneath the project Pages prefix, but **has not been deployed there**.

- Menu: existing logo and monochrome gateway, genuine Java button textures/font. WebGL fallback remains readable. Motion and sound are configurable for the review session.
- Advancements: seven connected sample family trees and a connected circular overview composition, exact Epic stone, approved original frames, authentic Java tabs/window, upright sprites, pan/pinch/zoom/fit/search/detail and compact/expanded states. Example nodes **are not new or awarded achievements**.
- Library: real chiseled-shelf, book and parchment textures, six labelled existing content excerpts, search, session-only bookshelf and resume, readable desktop spreads/mobile single pages, reveal feedback and two-option Recall demonstration. Direct `?view=library&start=physics` or `start=recall`.
- Minigames: authentic server-list composition, keyboard/selection, genuine local practice lobby and three capital recall questions. Other modes clearly marked visual previews; no pretend players/rank.
- Dailies: local time phase, separate streaks, check/reorder, phase settings and direct Physics/Recall links. Session-only proof, not daily record storage.
- Profile: synthetic player, existing neutral art, full-width banner/avatar/status composition, global rank honestly unavailable, current streak only, domain radar and compact mobile breakdown, bounded expandable bio with safe local-image formatting, selected Hall of Fame trophies, private heatmap preview and original-only decoration controls. Owner/public toggle is a **layout demonstration, not authorisation**. Existing profile/account code untouched; third-party decoration expansion deferred pending permission.
- Options: actual button states, theme/accent, opt-in non-musical Java click, reduced motion and component toast. Administration is an explicitly labelled visual queue mock, not real role management.

Settings and sample actions are transient; reload clears them. No production endpoints, cookies, user data or third-party requests.

## Assets and implementation

See [original Java manifest](assets/java-1.20.4/manifest.json) and [original project asset manifest](project-assets/manifest.json). The former uses hash-verified Java 1.20.4 official metadata and allowlisted textures. The bitmap font is a selectable font derived from its native ASCII pixels; no unofficial font is substituted for Latin UI. Long learning content uses a readable system font. The one UI click is non-musical; no soundtrack.

The reproducible asset preparation script is `tools/prepare-design-foundation-assets.py` (Pillow/fontTools required to re-materialise). It retrieves only the official client archive for visual textures and the hash-verified standalone click, never any music. The archive is not included or committed.

Component entry contracts are `mount*(container, ctx)` with root asset resolver, optional click, announce, navigation and validated Library deep-link. Styling is scoped and the main application files are unmodified.

## Verification

See [Stage 1 report](../../docs/design-foundation/REPORT.md), [screenshots](../../docs/design-foundation/SCREENSHOTS.md), [acceptance tests](../../docs/specification/ACCEPTANCE-TESTS.md), and [roadmap gates](../../docs/specification/10-roadmap.md). This proof requires owner visual approval before Stage 2.
