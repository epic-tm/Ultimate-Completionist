# Asset provenance and release review

Baseline: approved main `e83a29c3eace0fe1dc2ae069adf8781d55909065`. This inventory inspects repository files and metadata; it is **not** a legal determination or an assumption that possession grants redistribution rights. No original user asset was deleted, no protected recording was fetched or played for this audit, and nothing was deployed.

## New review assets: documented provenance

| Asset | Provenance and action |
|---|---|
| `master/shared/fonts/PixelifySans.ttf`, `VT323-Regular.ttf` | Official Google Fonts repository, SIL Open Font License 1.1. License files and SHA256SUMS preserved. Minecraft Ten was not added because redistribution permission was not established. |
| Hub/content/game/achievement sprites and diagrams | Original repository-native pixel artwork and original explanatory diagrams; nearest-neighbor integer scaling. Existing user-supplied achievement frame PNGs kept, not extracted or replaced. |
| UI sound | `master/shared/audio.js`: original short filtered-noise tick, opt-in. No copied soundtrack or newly extracted Minecraft audio. |
| Ear Lab and academic aural checks | Original isolated Web Audio pitches, intervals, chord examples and pulse exercises only. No copyrighted melodies, hooks, scores or recordings. |
| World Explorer | Natural Earth public-domain map geometry; flag-icons MIT; UN WUP capital metadata with CC BY 3.0 IGO attribution and documented geopolitical/representative-location conventions. See the dataset source report. |
| Strategy Arena | Original chess sprites and independently generated legal chess positions. Runtime chess.js BSD-2-Clause notice preserved; Python-chess GPL is an unbundled build/test dependency, not included in the product. |
| Recall | `ts-fsrs 6.0.1` MIT plus bundled srs-kit BSD-3-Clause, notices retained. User-uploaded media stays local with size/resource checks and no public redistribution. |

## Baseline items still needing owner provenance / release review

| Existing asset | Observed repository evidence | Release recommendation |
|---|---|---|
| `index.html`, `achievements.html`, `achievements-v2.html`, `title.html` embedded TTF | Font metadata calls the font “Epic Block” / “Epic UI”, regular. Three copies share SHA256 `3c03746df6598318995808b285c523ba5448214b6be65fa5eb0c07c9572e9891`; title font differs. No copyright/license URL or license table name was found in the embedded TTF name metadata. A custom name does not establish authorship or permission. | Preserve original approved look for comparison; either obtain actual font licensing/provenance or use the prepared OFL typography alternative before a broader redistribution/release. |
| `click.js` inline WAV | Existing 48,894 bytes, SHA256 `1ac0e1aea3cbe9f29336af9c941c77cdf729ed92fd914661e0e3f9c508c2d1ad`; no license identified. No claim made about its source. | Preserve legacy production file pending owner review; local review can instead use the shared original opt-in tick without constructing/playing this sample. |
| `audio/bg_music.mp3`, `audio/hover.mp3`, `audio/unlock.mp3` | All three files in baseline are **zero bytes**; no active menu reference identified. Inactive `script.js` references absent `assets/sounds/achievement.mp3`; current index does not load that script. | Do not describe these as working sounds. No soundtrack added. Leave untouched until separately approved cleanup. |
| `ui-frames/standard*.png`, `challenge*.png` | Repository history records supplied compact PNG frames and uploaded gold textures; explicitly requested by Epic. | Preserve frame appearance and files. Ask before replacing; confirm redistribution permission before public release. |
| `assets/borders/*.png` (nine images), `assets/genesis-example.jpg`, `dashboard-landscape.webp`, `dashboard-winter.webp`, `epics-completionist.webp`, `profile-night.svg`, inline `index.html` WebP | Existing baseline assets, no reliable explicit license found in repository inventory. `gateway.js` and `portal.js` are local procedural canvas code with no external image/data/audio reference in the inspected source. | Keep baseline intact. Document owner-provided/source provenance and obtain rights or replace only where necessary. Procedural monochrome gateway remains preferable to copying franchise textures. |
| `profile.js` existing Discord decoration/catalogue links | Baseline references `cdn.discordapp.com` and `discord-decoration.art`; no new decoration files introduced by this assignment. | Confirm applicable rights and availability before broader release; do not download/repackage additional third-party decorative assets without permission. Old customizations preserved. |

## Review-only alternative

The separate [licensed typography and original UI sound comparison](https://github.com/epic-tm/Ultimate-Completionist/tree/review/master-atlas-licensed-assets-2026-12-28) uses existing licensed Pixelify Sans/VT323 in an optional local atlas view (`master/atlas.html?assets=licensed`), keeping supplied frames, node art, identifiers and original default typography available for side-by-side comparison. The review iframe uses the shared original opt-in UI tick rather than constructing the baseline WAV sample; normal account-aware production appearance and audio code path remain unchanged. This **does not** remove the baseline embedded font/source asset bytes from repository history or confer rights over them. Review owners can choose the licensed style and safely remove/relicense legacy distribution only after approval.
