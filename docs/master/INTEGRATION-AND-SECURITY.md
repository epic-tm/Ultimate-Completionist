# Integration, trust and release boundary

## Preview entry
Check out the review branch, run `python3 tools/serve-master-review.py --open`, or on Windows with Python installed use `py tools/serve-master-review.py --open`. The app opens at http://127.0.0.1:8788/Ultimate-Completionist/master/index.html. The server binds to loopback only, refuses dotfile access and directory listing, and respects the existing legacy base path. Close with Ctrl+C. This is a genuine playable browser review, not a deployed service. Optional `--duels` explicitly starts a separate verified loopback-only process on an OS-assigned free port, advertises its real service only after health verification, and shuts it down on parent exit. Private room tokens and server-authoritative scores remain in memory. Without the flag, the Minigames link is setup information, not an inactive fake lobby.

No actual member credentials should be entered in this build. Existing live main remains the approved 263-achievement release. Main navigation is unchanged on live domains; the branch adds reviews in a separate path. The atlas preview uses a local fixture account with a separate UID. No production credential or sync script is loaded by the fixture. The legacy app's `ucAchievementRelease.canConnect` must stay exact-origin-and-path allowlisted.

## Stable routes and identity
| Learning surface | Entry path | Identifiers |
|---|---|---|
| Hub | `master/index.html` | browser-local recent station list (safe relative routes only) |
| Advancement | `master/atlas.html` | existing immutable domain/id pairs; candidate extensions review-only |
| Knowledge | `master/knowledge/index.html?mode=encyclopedia&entry=...` or `master/knowledge/graph.html?entry=...` | `knowledge.<subject>.<slug>`; immediate real prerequisite edges |
| Handbook | `master/knowledge/index.html?mode=handbook&entry=...` or `&achievement=domain/id` | `skill.<slug>`; published achievement IDs |
| Recall | `master/recall/index.html?article=...` or `?guide=...` | stable card ID and article/guide ID |
| Play | `master/games/index.html?game=...&variant=...` | independent game IDs (world, memory, maths, reflex, typing, knowledge, ear), validated kebab variant; Ear Lab local record history separate |
| Academy | `master/academics/index.html?topic=...` | `lc2028:<subject>:<topic>`, not achievement completion |
| Dailies / profile | existing legacy routes | preserve existing quest, account and progress IDs; new targets independent of streaks |

Learning cycles are not proof of mastery. A recall grade is a self-report of retrieval, a game score is a local practice record, and a curriculum exercise is original practice unless verified official material is linked. Nothing automatically awards a high-stakes achievement from a local game result. Keep future server-side evidence review separate from private practice.

## Data boundary and staged rollout
1. Local-only namespaces for new review data; bound media imports, sanitize data and URLs, no secrets. Do not mix the local fixture's progress into live member state.
2. The independent [private learning-state sync branch](https://github.com/epic-tm/Ultimate-Completionist/tree/review/master-learning-sync-2026-12-28) contains a rollback-default RLS/CAS candidate and disabled reference adapter; no account or app activation. Before connecting any feature, reconcile schema with **authorized staging**; use additive tables, immutable IDs, owner-keyed review history, row-level security with least privilege, server-side role checks, idempotency keys and optimistic revision/version checks for sync. Add migrations only after rollback test, schema diff and approval. Do not run candidate SQL automatically.
3. Separate private study history (owner only) from deliberately published trophy evidence and minimal public profile summary. Profile visibility is a server-side policy, not a UI toggle alone. Export/deletion/retention policies must be documented before production.
4. Real ranked multiplayer requires server-authoritative game state, authenticated match IDs, timestamps, replayable actions or verifiable scores, duplicate/race controls, rate limits and anti-abuse review. Do not trust localStorage, client clocks or client-submitted final scores for global rankings.
5. Admin: role-based access enforced by RLS/RPC; no embedded service keys; audit actor/action/target/revision; no user-controlled role escalation or self-verification; safe content editing workflow and staging health checks. Moderation is not a requirement for friends' own local progress.
6. Validate actual signed-in staging accounts (Owner/Admin/Verifier/Member/guest), network policy, account migration and profile privacy before enabling flags on live; native iPhone Safari and accessibility testing needed. All other systems remain disabled/review-only until proven.
