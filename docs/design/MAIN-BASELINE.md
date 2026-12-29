# Main-derived Ultimate Completionist interface

**Owner direction, 29 December 2026.** The previous standalone Stage 1 proof is not the foundation. The live main interface is the visual baseline, including its typeface, spacing system, menu, buttons, supplied frames and profile composition. Continue by making small, integrated improvements to the real application. This branch starts at main `d5dffe136099343aa0fa6873b114f5fa9fc2cba4`; do not merge any prior proof wholesale.

## Non-negotiable reference
- Use the embedded original Epic/J pixel typefaces, unchanged. Do not generate or switch to another Minecraft-like font. Body, headings, cards, labels, fields and controls should use the existing typography hierarchy. Check actual glyphs at phone and desktop sizes and avoid clipping baseline or descenders.
- The owner supplied Minecraft Java advancement screenshots (compact horizontal progression, closely spaced siblings, short shared white routes with dark outlines, silver window, stone background). Use the exact owner-authored stone texture directly if available, without reprocessing. Do not change the main menu's animated portal.
- Keep the existing supplied 52×52 earned/unearned frame PNGs, native 16×16 item sprites, theme and account profile identity. Pixel-art should be crisp; no smoothing or generic gradient decoration.
- The catalogue and earned state are real, not a few demo nodes. Each domain is a single connected tree with a shared origin and logical progression. Overview is a single connected circular structure; convergence and the automatically derived final title remain central. Branches show relationships, not mandatory claim order. Do not shrink the entire catalogue to an unusable miniature by default; optional fit and pan/zoom.
- Keep the main menu's **Dashboard** label and route. Dailies belongs inside the functional dashboard, with configured routine windows and separate streaks. Keep personal planning, date navigation, completion, search/navigation and existing data boundaries. Do not show imaginary learner progress, accounts, ranks or multiplayer.
- Desktop and mobile both matter. Test portrait, landscape and narrow viewport; preserve visual consistency and usable touch targets. Profile, settings and other existing screens remain intact while this work is under review.

## Acceptance and release discipline
1. Compare actual main screenshots before changing anything.
2. Implement directly in main-derived source, not a second gallery.
3. Render the real root page and achievement iframe, including populated domains, Overview, detail/search and Dashboard with a synthetic permitted account.
4. Inspect both desktop and mobile images for typeface, node/line alignment, spacing, clipping, touch and visual rhythm; repeat after fixes.
5. Run catalogue, access, layout and browser regression checks; exercise signed-in fixtures and guests with network isolated from production. Record actual test limits (emulation is not a real iPhone).
6. Preserve existing stable IDs, earned progress, profile/quest records and private permissions. No production data changes or deployment. Review branch only, awaiting owner approval before any major merge.

The full Master Roadmap remains the controlling plan. This document corrects the implementation baseline and visual review standard; it does not mark unimplemented Library, Minigames, ranking, account security or other roadmap features complete.
