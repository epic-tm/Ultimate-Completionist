# Learning and Training — incremental release

This additive release leaves the existing site entrypoint, Dashboard, legacy Learning Hall and Handbook access, account permissions, profile, catalogue and earned achievement data in place. The existing Library and Minigames hubs link two new self-contained modules. No production database or server APIs are added.

## Practice Library

`learning/index.html` offers bounded original, independently reviewed learning material. It is not the final comprehensive Library design or a complete course.
- A 195-entry country/role-qualified-capital retrieval sequence with sourced alternative answers.
- Twelve source-linked language pathways; four partial beginner starters (Japanese, Irish, Filipino, ASL); ASL is linked video-first.
- Three original Leaving Certificate Higher Level modules: resistor networks, limiting reagents and yield, quadratic graphs, with 600 generated and checked fresh practice problems, worked corrections and independent assessment. They are original problems, not SEC exam material or a guarantee of course coverage.
- An optional non-clinical attention-planning lesson, cardistry and 3×3 F2L physical skill practice.
- 231 text recall cards with the preserved FSRS core. Results, bookmarks and review history are device/browser-local; software checks do not prove competence or automatically award achievements. No previous private review state or actual account data is read or overwritten.

Reference and software licensing: `learning/PROVENANCE.md`. Original Epic UI font, original CSS book covers, no copied third-party courses, recordings, songs or proprietary artwork.

## Training

`training/index.html` offers World Explorer, Memory Arena, Maths Rush and Ear Lab. Self-marked practice, typed or otherwise appropriate challenge modes, correction, weak review and durable browser-local best records are separate. No multiplayer, account/profile/achievement award integration, public ranking or private Arcade link. The server-style menu reports only local play, not simulated player counts.

Reference and asset provenance: `training/sources.html`, `training/ASSET-MANIFEST.json`. Flag illustrations retain their MIT license; Natural Earth geometry is public domain and UN capital data is attributed CC BY 3.0 IGO. Original local UI tick and isolated educational tones only; no new soundtrack.

## Regression and boundaries

The change is restricted to the two additive modules, two root hub links, exact preservation-test allowlist, and new release tests. The canonical 263 counted achievements, historical IDs, final derived award policy, original font, existing assets, account and progress code remain untouched.

CI runs the existing main interface suite plus public-scope hashes, module contracts, actual Pages-prefix route navigation and real Chromium/WebKit browser workflows (including mobile-sized/touch views). The test environment uses synthetic or browser-local records and blocks production HTTP writes. Physical devices, real human learning or verified performance, cross-device record synchronization and account/security integration remain separate review gates.
