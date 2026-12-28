# Minigames

> Stage 0 draft, based on the owner-supplied 28 Dec 2026 roadmap. REQUIRED / PROPOSED / RESEARCH / DEFERRED / OPEN labels remain as supplied; no proposal is promoted by this copy.

### 5.1 Design and purpose (REQUIRED)

The Minigames menu follows the authentic Minecraft Java multiplayer server-list design within the stated permission, not a generic card dashboard. Recognisable game icons, concise descriptions, selection, appropriate buttons and authentic visual states; mobile touch support. Preserve the atmosphere but do not display fabricated player counts, latency or online status. Solo training games have purposeful, low-friction practice and optional standardised challenges; friends may later compete/cooperate when actual secure networking exists. Minigames should develop genuine skills/knowledge; they must not be a new doomscrolling loop. Do not reinvent superior existing tools merely to fill the list.

### 5.2 Roster decisions

| Existing game | Direction | Required redesign/evidence |
|---|---|---|
| World Explorer | KEEP/REDESIGN | Fast Anki-like show-answer recall (no required typing in routine practice), meaningful full-set coverage, regional mastery, map/flag/capital/subdivision modes as appropriate, track weak items, distinguish free recall vs recognition. Optional stricter independent challenge. |
| Memory Arena | KEEP/REDESIGN | Real memory techniques and practice; configurable length/timing, numbers/cards and relevant recall types; meaningful progression towards whole shuffled decks and long sequences; report partial/exact recall transparently. |
| Maths Rush | REDESIGN | Focus on useful mental techniques, efficient mental answer reveal, validated generators, progressively larger multiplication and other calculation types, optional speed/accuracy challenge and calendar calculation. Avoid random superficial MCQs. |
| Ear Lab | REDESIGN | Pitch identification: recognise notes and their octaves, compare higher/lower notes, intervals, chords and rhythm as valuable support. Test reference-pitch versus unaided identification separately; immediate playback/feedback/volume controls and no guarantee of absolute pitch. |
| Knowledge Arena | RECONSIDER | Library-linked meaningful general-knowledge practice/challenges, not a tiny generic trivia bank. Integrate with Recall rather than duplicate it. |
| Strategy Arena | RECONSIDER/REMOVE | Existing chess drills are limited; retain chess Handbook and reputable external training resources. Do not rebuild chess.com. Keep an internal chess mode only if a distinct well-tested useful training purpose is approved. |
| Type Battle | REMOVE | Use a curated external typing tool (e.g. Monkeytype) and evidence protocol where appropriate. Preserve relevant records/achievement mappings. |
| Reflex Lab | REMOVE | Link existing reaction testing tools where appropriate; acknowledge device/measurement limits. Preserve relevant evidence links. |

Candidate minigames **not yet final-approved:** Elemental (periodic table), Signal (audio/visual Morse), Chronology (history ordering), Star Atlas (night-sky recognition), Mind's Eye (spatial reasoning). Assess scope/transfer and whether these belong within existing games rather than proliferating menu entries. No arbitrary roster count. Approve an exact roster before implementation. Game names in the prior proposals are working titles.

### 5.3 Game engine and records

Practice and challenge are separate. Practice supports reveal, learn from corrections and weak-item scheduling with minimal typing; challenge uses declared conditions and honest scoring. Meaningful records should persist independently of bounded history; compare equivalent settings and dataset editions. Validate day boundaries in user's timezone and daily seed semantics; label daily vs all-time records clearly. Local unverified records are useful but not proof of global standing. Remove/retire games without destroying historic user data.

Audit finding to reproduce/fix: the original generic game engine retained only the last 180 records and recomputed personal bests from them, so an earlier best disappeared. Also daily PB filters differed and old records could show as current-day results. Add regression tests; check every engine, not just the original common engine. If a game uses mobile audio, test actual iOS user-gesture playback, latency, accessibility, headphones/volume, touch and orientation.

### 5.4 Multiplayer and arcade (staged)

**PROPOSED:** private friend duels and party/cooperative challenges for suitable games; equal prompts/rules, trustworthy server-side game state, authenticated lobbies, abuse controls, disconnect/reconnect and no fabricated live metrics. The audited local-loopback duel is a prototype, not proof of publicly playable multiplayer. Don't promise multiplayer until networked verification across devices works.

**DEFERRED:** mobile-friendly arcade for enjoyment, using existing appropriately licensed open-source games or original alternatives, preserving licences and attribution. Research repositories and actual redistribution permissions; do not recreate protected games or assets. Fun is legitimate and doesn't have to earn site achievement progress. No artificial ranking benefits or compulsory arcade streaks.

**DEFERRED:** friends-only free random collectible/crossover concept; optional original characters such as Ephy. No real money, purchasable currency, trading for monetary value, paid pulls, gambling-like pressure, limited-time manipulation or engagement incentives. Other games' assets require actual permission, even in private access. Use only independently original or properly authorised material; never assume privacy waives copyright. Keep private assets protected and separate from the public repo. Not a release blocker.

---
