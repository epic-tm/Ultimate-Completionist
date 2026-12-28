# Ultimate Completionist permanent design reference
Version 2026-12-28 · applies to every new system · owner: Epic

## Identity
An original pixel-art human-learning world inspired by Minecraft's Java advancement screens, Bedrock inventory clarity, recipe-book search/tabs and multiplayer server list. It is not Minecraft, and should not impersonate Mojang. **The One Who Remained Human** crowns the seven connected domains. Keep the approved grey/gold 52×52 achievement frames; do not redesign the approved achievement card schema without review. Maintain the monochrome End Gateway for menu transitions; no animations fighting reading, reviewing or practising.

Official references for patterns (not source images to redistribute):
- [Java advancements/recipe book introduction](https://www.minecraft.net/en-us/article/minecraft-snapshot-17w15a)
- [Recipe book, inventory and keyboard navigation](https://www.minecraft.net/en-us/article/minecraft-26-4-snapshot-9)
- [Minecraft Usage Guidelines](https://www.minecraft.net/en-us/usage-guidelines), [EULA](https://www.minecraft.net/en-us/eula). Fonts, textures, logos and game sounds are protected assets; do not extract or add them without explicit redistribution rights.

## Visual grammar
- Heading: self-hosted **Pixelify Sans** (400–700), SIL OFL 1.1, original unmodified variable font. Minecraft Ten is not shipped because we have not established redistribution permission.
- UI text: self-hosted **VT323**, SIL OFL 1.1, 21–24px / 1.25 for legibility. Dense article prose can use system sans at 16px / 1.6; formula and diagrams prioritize clarity. Existing project embedded font remains in legacy files pending provenance audit; don't copy it into new modules.
- Charcoal background #181818, surfaces #272727, slots #202020; dark 2px outer borders with contrasting upper-left/lower-right bevels, flat face. No curved cards, neon glow, glass effects, gradients as decoration, gratuitous shadows. Stone noise must be original, subdued and never obscure text.
- Text #f4f4f4, muted #bcbcbc; gold #e5ca73 achievement distinction, green #91cc81 verified/success, coral #f49e91 errors. Never encode status using colour alone.
- Draw original native 16×16 sprites using a few deliberate shaded values and dark outlines. Integer scales ×2, ×3, ×4; use image-rendering:pixelated. Never scrape or redistribute Minecraft textures, icons or audio. Do not redraw franchise logos.
- Minimum 44px touch targets; clear keyboard focus, escape closes overlay, no hover-only meaning, mobile layouts stack rather than shrink into unreadable views. Honour reduced motion. For large graphs, default human-sized nodes and an actual panning/zooming viewport.
- Menu buttons use flat grey, 2px bevel, white text and active inset. Distinct states use selection outline, not only colour. Use one optional original click sound, opt-in and respect mute. No background tracks added.
- Content: do not force uniform cards. Server list is a vertical table of rows with 48–64px native-scale icons; selected row shows modes and real record. Recipe book uses slots/tabs/search; reading uses useful hierarchy, ample measure, worked examples and references. Review shows one card at a time.
- Desktop clear sidebar, mobile top/back navigation, no horizontal overflow except intentional tree viewport. No fake live players, rankings, online status, completed coverage or demo buttons masquerading as features.
- Keep existing account and progress IDs; all substantial systems are review-only until backend, migration, access and data validation. Never use public prod credentials in a preview. Label local-only records and keep different feature namespaces separate.

## Shared UI and future contribution loop
`master/shared/design.css` is the canonical token/style source for new review pages. Import it before page-specific styles. See `master/shared/fonts/*-OFL.txt` for full licenses. Fonts source:
- https://github.com/google/fonts/tree/main/ofl/pixelifysans
- https://github.com/google/fonts/tree/main/ofl/vt323
- SHA256 in `master/shared/fonts/SHA256SUMS`; retrieved from official Google Fonts repository on December 27, 2026.

Before every feature: read this reference and latest user decisions. Implement; test real user entry point; capture 1440×900 desktop and 390×844 mobile screenshots; inspect both; fix issue(s); re-render; check keyboard and touch, overflow, legibility, empty states, functional tests, and record remaining limitations. A preview is not a production release. The approved main interface is the baseline; feature branches preserve it until authorization and tests.

The local atlas exposes an optional licensed-typography comparison (`master/atlas.html?assets=licensed`) retaining original approved default layout and user-supplied frames. It uses the same Pixelify Sans/VT323 as the learning world, tested in both Chromium and WebKit. Review atlas sound reuses the shared opt-in original tick and does not instantiate the baseline embedded WAV. See [specific asset provenance inventory](ASSET-PROVENANCE-REVIEW.md) before approving broader release.
