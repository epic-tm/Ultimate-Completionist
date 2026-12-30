# Training — incremental release

Four single-player training games: World Explorer, Memory Arena, Maths Rush and Ear Lab. Self-marked practice, appropriate scored challenge modes, correction, weak review and durable browser-local best records are separate. No multiplayer, account/profile/achievement award integration, public ranking or private Arcade link. The server-style menu reports local play, not simulated player counts.

Reference and asset provenance: `training/sources.html`, `training/ASSET-MANIFEST.json`. Flag illustrations retain MIT license; Natural Earth geometry is public domain and UN capital data is attributed CC BY 3.0 IGO. Original local UI tick and isolated educational tones only; no new soundtrack.

This release changes only the Minigames hub and dedicated Training module with its tests/docs/CI. The existing Library hub, Wiki lock and Learning Hall, Dashboard, profile, account/access/sync/database, catalogue IDs and 263 counted achievements remain unchanged. The separate Library redesign is not included.

The two existing Dashboard browser test startup lines wait for document load and font readiness before the same actual navigation click. This is a narrow deterministic test-only readiness hardening after repeated CI startup timeouts, not a bypass, retry or change to application behavior. Existing assertions and timeouts are retained.

CI runs the existing main interface suite plus public-scope hashes, module contracts, actual Pages-prefix route navigation and Chromium/WebKit browser workflows, including mobile-sized/touch views. Physical devices, real human learning or verified performance, cross-device records and account security integration remain separate review gates.
