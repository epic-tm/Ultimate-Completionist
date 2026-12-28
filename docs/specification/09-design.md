# Website design & authentic asset governance

> Stage 0 draft, based on the owner-supplied 28 Dec 2026 roadmap. REQUIRED / PROPOSED / RESEARCH / DEFERRED / OPEN labels remain as supplied; no proposal is promoted by this copy.

### 9.1 Visual standard (REQUIRED)

**Authentic Minecraft appearance, modern usability, Ultimate Completionist identity.** Preserve the existing main menu with Ultimate Completionist title, seamless portal animation, rotating splash text, Minecraft-style font/shadow, accurate permitted UI buttons/sounds, version display, existing monochrome direction and settings. Do not introduce effects previously rejected (laggy cursor-responsive background, unwanted glow, crowded/oversized controls). Respect prior preference for flat bedrock-like greys/neutral surfaces over an inconsistent stone-button approximation where applicable; compare actual current UI and chosen reference with Epic rather than silently reverting approved changes.

| Page | Direction |
|---|---|
| Main menu | Authentic menu visual language, smooth portal, restrained monochrome and personal accent settings. Keep established navigation for Achievements, Library, Minigames, Dailies, Profile, Settings/About; confirm exact arrangement. |
| Achievements | Faithful authorised Java advancement interface, original/permitted domain art, actual authorised item assets where appropriate and matching original accomplishment icons. |
| Library | Minecraft library atmosphere and chiseled shelves, large readable covers, book interactions, clear spacious learning view. |
| Minigames | Authentic server-list design, play options, truthful metadata. |
| Dailies | Minimal time-aware ordered tasks, separate streaks, accessible controls. |
| Profile | Unified Minecraft visual language with original gacha-inspired presentation conventions, namecards/trophy showcases. |
| Settings / About / Admin | Same shared components; clear real controls, no generic mismatched dashboards. |

### 9.2 Asset permission (explicit user statement, REQUIRED handling)

**Epic states that they have obtained permission to use Minecraft assets and explicitly instructed that Dot be told, so authorised assets can be used in the Minecraft interface design.** Do not quietly substitute generated lookalikes, emojis or generic symbols for available authorised assets. This statement does not itself document the precise scope. Before copying, embedding, modifying, distributing or committing third-party assets, confirm the applicable permission version, assets, derivative use and public redistribution rights; preserve non-sensitive proof or obtain clarification when scope is uncertain. Use actual assets from a user-authorised source within that scope; if inaccessible or not covered, ask Epic to provide authorised assets or approve a visually distinct original alternative. Don't silently fetch/reconstruct disallowed assets. Music, recordings, other game properties and third-party mods/resource packs are not authorised by a blanket claim about Minecraft and require their own rights; no protected music reconstruction or unauthorised fetching. This roadmap is not legal advice or a licence grant.

**Asset manifest (required):** component/asset ID, file path, original filename, game/version or origin, method of authorised acquisition, permission/licence/scope reference, changes/resizing, intended usage/public distribution, attribution obligations, file hash where practicable, reviewer, status. Include fonts, UI frames/textures, buttons/states, block and item sprites, sounds (authorised non-musical UI effects), portal texture/backgrounds, original custom icons and covers. Distinguish authentic, original, approved third-party, placeholder, missing or rejected. No unexplained generated approximations; placeholders visibly labelled and removed before release. Use pixel-appropriate rendering and meaningful accessible labels.

### 9.3 Design system before page rollout (REQUIRED)

Create a single reviewable component demonstration for authentic font/rendering/scale/shadow, buttons/rest/hover/focus/press/disabled, frames, panels, advancement tabs/toasts, server rows, bookshelf/books, form and checkbox states, progress styles, theme tokens, readable lesson typography, sounds, motion and responsive controls. Compare with the exact authorised reference and selected game edition. No styling each page independently. Implement reusable components/tokens and cross-page theme/sound settings. The owner's confirmed reference or screenshot, not a generic web design, is the visual acceptance baseline.

- Use larger touch targets, responsive width/height, panning/zooming, keyboard/focus navigation, reduced motion, colour contrast and labels while preserving pixel-sharp forms; do not merely scale down desktop.
- Use pixel font for short identity/navigation and headings. Readable body text, proper mathematical layout and native-script fonts for sustained learning. Optional reading mode if helpful; retain sufficient contrast and readable text sizes.
- Seamless lightweight portal, quick book animations, page turns and selection highlights; no redundant animation delay. Support skip/reduced motion and no unexpected loud audio. Respect mute/volume preferences and avoid protected musical content.
- Avoid excessive rounded cards, decorative badges/numbering, filler copy, gradients/glow, wasted space, tiny text, unexplained icon-only controls, nested tabs or confusing scroll containers. One primary purpose per view. Meaningful content first.

### 9.4 Evidence

For each major page provide paired original reference and actual implementation screenshots (desktop and mobile, consistent zoom where possible), short recordings showing animations/interactions, asset manifest links, responsiveness/contrast/performance results, actual playable review build. Provide screenshot/recording evidence of core flows, not selected static screen only. Include failed cases and known deviations. Do not assert exact asset use or visual fidelity without verifying. Owner approves design foundation before mass redesign and every subsequent meaningful deviation.

---
