# Walk the review world

**Review branch only, not the live site.** No production account, database or credentials are required. The demo uses local browser storage and new review-only modules; its records are not verified accomplishments or public rankings. Do not copy real account credentials into a preview.

## Start the actual build
1. Download the [review branch ZIP](https://github.com/epic-tm/Ultimate-Completionist/archive/refs/heads/review/master-platform-2026-12-28.zip), extract it, and open a terminal in the extracted repository folder.
2. Windows: `py tools/serve-master-review.py --open` (if `py` is unavailable, try `python`). macOS/Linux: `python3 tools/serve-master-review.py --open`.
3. The local browser opens `http://127.0.0.1:8788/Ultimate-Completionist/master/index.html`. Keep the server running while you try the demo. Ctrl+C stops it.

The preview is loopback-only on your computer. A live internet connection, real member identity, staging credentials, public multiplayer and verified score are **not** required or simulated. Use a separate browser profile for disposable practice. Mobile screenshots were captured in actual browser engines, not a physical iPhone test.

## Follow the connections

| Try | What to expect |
|---|---|
| [Today](http://127.0.0.1:8788/Ultimate-Completionist/master/today/index.html) | See real local due reviews, started pathways and eligible delayed practice; an empty device receives honest choices rather than fabricated counts. |
| [Licensed Atlas type comparison](http://127.0.0.1:8788/Ultimate-Completionist/master/atlas.html?assets=licensed) | Optional consistent licensed fonts on the same advancement tree and approved frames; normal atlas route keeps the original look for comparison. |
| [Search Standard Bearer](http://127.0.0.1:8788/Ultimate-Completionist/master/search.html?q=standard+bearer) | Choose the achievement and view its requirements, related family nodes, Handbook and unverified benchmark. Hidden names are not in the index. |
| [Free-response benchmark](http://127.0.0.1:8788/Ultimate-Completionist/master/assessments/index.html?protocol=i-flags50) | Read the independent evidence criteria, then play a public seeded practice session. No automatic award. |
| [Typed capital recall](http://127.0.0.1:8788/Ultimate-Completionist/master/games/index.html?game=world&variant=capital-recall) | Retrieve a role-qualified capital name without choices, receive exact correction, and keep a separate local practice record. |
| [World geography guide](http://127.0.0.1:8788/Ultimate-Completionist/master/knowledge/index.html?mode=handbook&entry=skill.geography) | Entry test, progressive practice, correction, benchmarks, references and related Recall/game links. |
| [CFOP speedsolving guide](http://127.0.0.1:8788/Ultimate-Completionist/master/knowledge/index.html?mode=handbook&entry=skill.cfop-speedsolving) | Practise original fresh-case cubing drills and stage timing with linked Recall; no new achievement criterion. |
| [Knowledge prerequisite tree](http://127.0.0.1:8788/Ultimate-Completionist/master/knowledge/graph.html) | Explore actual topic dependencies, click a topic and see connected articles/guides. |
| [Strategy Arena](http://127.0.0.1:8788/Ultimate-Completionist/master/games/index.html?game=strategy&variant=mate-in-one) | Choose a mode and play original, independently validated chess tasks. A legal wrong move gets correction; local result is not Elo. |
| [LC 2028 normal distribution](http://127.0.0.1:8788/Ultimate-Completionist/master/academics/index.html?topic=lc2028%3Amaths%3Anormal-distribution) | Official curriculum page anchor, original explanation/diagram and guided to independent practice. Follow linked Recall cards. |
| [Original multi-part exam practice](http://127.0.0.1:8788/Ultimate-Completionist/master/academics/index.html?practice=maths%3Aalgebra-model) | Original contextual tasks and model/rubric self-assessment; not official SEC questions or marks. |
| [Physics trolley evidence](http://127.0.0.1:8788/Ultimate-Completionist/master/academics/index.html?practice=physics%3Amechanics-data) | Original mixed mechanics questions with a model and criterion checklist; no raw response saved and no automatic grade. |
| [Proportion numeracy guide](http://127.0.0.1:8788/Ultimate-Completionist/master/knowledge/index.html?mode=handbook&entry=skill.proportional-numeracy) | Work through proportional reasoning and open the real Proportions minigame or the linked Recall prompts. Learning-only, no award. |
| [Recall](http://127.0.0.1:8788/Ultimate-Completionist/master/recall/index.html) | Select a universal deck, review a card and rate Again/Hard/Good/Easy. Craft a private image card and add multiple rectangles; each target gets independently scheduled. Preview import before confirming; use a disposable file. |
| [Learning Records](http://127.0.0.1:8788/Ultimate-Completionist/master/records/index.html) | Inspect device-local modules, download private backup, preview import and plan. Do not restore unless using disposable data and you intend to change local records. Never share unencrypted backups publicly. |

## Try the real two-client local duel
Stop the ordinary server, then run `py tools/serve-master-review.py --open --duels` (Windows) or `python3 tools/serve-master-review.py --open --duels` (macOS/Linux). From the server-style Minigames lobby, open the real private Maths Rush duel. Create a room in one browser profile, join its code in a second profile/context **on the same computer**. Both players ready up and receive the same server-owned sequence, with one answer each per round. Timer, scores and the final result are server-authoritative; no simulated player or fake online count. Closing the launcher closes the child server. No internet multiplayer, ranked play or real account link is claimed.

## Review evidence
- [Full development report](MASTER-REPORT.md)
- [Actual desktop and mobile screenshots](SCREENSHOTS.md)
- [Permanent Minecraft-inspired design rules and licensing](DESIGN-SYSTEM.md)
- [Integration and security boundaries](INTEGRATION-AND-SECURITY.md)
- [Remaining work and release gates](BACKLOG.md)
