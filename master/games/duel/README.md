# Private Maths Rush Duel — loopback review only

**Working two-client review, not production multiplayer.** No database/API/account connection, public deployment, matchmaking, friends system, cross-device play, verified achievement unlock, online rankings or persistent results. All player counts are actual recent authorized requests from the two room seats; no simulated players, bots or fake presence.

## Run

From the integrated review checkout, run:

```sh
python tools/serve-duel-review.py --port 8790
```

Open `http://127.0.0.1:8790/master/games/duel/` in two separate browser contexts on the same machine (e.g. distinct browser profiles, or regular/private). Player 1 creates a room and shares its eight-character random invitation code. Player 2 joins using that code. Once both click Ready, the server starts the same arithmetic round for both clients. A secure random per-seat capability remains private to that player's sessionStorage; it is not embedded in URLs, invitations, scores, or opponent state. Refresh reconnects to the same seat while that room remains available.

The launcher prints its full loopback URL exactly once after binding, including the actual port. Use `--port 0` for an OS-assigned ephemeral port, or the default 8790. A strict loopback-only health check is `GET /api/duels/v1/health`, returning `{"service":"uc-private-duel","version":1,"scope":"loopback-review"}`; no player or account data exposed. The combined launcher should start the subprocess only on explicit opt-in, verify this response on its actual child port, and terminate the child on exit. Requests and private codes/tokens are not logged. The server may also be stopped with Ctrl+C; all in-memory rooms are discarded.

The integrated branch supplies the permanent shared stylesheet and the original licensed Pixelify Sans/VT323 fonts in master/shared/. This isolated feature branch was based on main and uses temporary copies of those exact files for tests; it does not duplicate their tracked assets. All other code and the original 16×16 crossed-sword sprite are included here. Review pages served using ordinary static hosting cannot play a real duel (the JSON service is required). Do not advertise playable network mode there. External link to this separate local server is the intended combined review seam. The anti-framing headers deliberately prevent embedding in another origin.

## Rules and actual state transitions

- Lobby: maximum 2 players; both must be connected and ready. Never fill an empty player slot with a bot.
- Ten server-generated integer arithmetic rounds. Addition, subtraction with nonnegative result, multiplication and exact division. The two clients receive the same prompt and cannot submit the next or earlier round.
- Server clock: 20 seconds to answer, with both answers sealed until both submit or deadline. One answer per player per round; each correct answer is one point. No client-owned timing or final score. Three-second correction intermission, then the next server-issued problem. Final table includes each player's answer, correct answer and per-round outcome. Ties remain ties; network latency is not a tiebreaker.
- Results: server calculates scores, determines tie/win by total correct answers, displays matching independent player perspectives, and never grants mastery or achievement completion.
- Lobby expires after 5 minutes, match lifetime at most 10 minutes, results/abandoned room available for 3 minutes. A player with no authorized heartbeat for 25 seconds during play abandons the duel; no winner or record is declared. Reload before that threshold preserves seat. Leaving an unfinished room abandons it explicitly. Server restart loses all rooms/results—intentional. The UI offers a clear reset if local connection is interrupted.
- Polls are 900 ms and use the server's reported remaining milliseconds for display only. Client timer is approximate because of transport/browser scheduling; server timestamp wins every deadline. Background-tab throttling may cause disconnect; do not compare this as a latency competition.

## Security boundary and limits

Only `127.0.0.1` IPv4 listening, strict matching Host, same-origin POSTs and fetch metadata checks. A narrowly allowed same-site top-level navigation GET to the public HTML entry point permits the opt-in combined launcher link across loopback ports; APIs and other assets still reject cross-origin requests. No CORS. No external static file access, server-side secrets, credentials or sensitive account data. Static HTML uses self-only CSP and anti-framing; JSON/static responses use no-store, no-referrer and nosniff. The server serves an explicit file allowlist; request log disabled so room codes and tokens do not enter logs. JSON body max 1024 bytes with strict content type/length/method. Room cap 32, socket/thread cap 32, socket timeout 8 seconds, IPv4 loopback IP request rate 360/min, room creation 12/min, join attempts 24/min, each authorized token 12 requests/5 sec. Rate keys/rooms cleaned on expiry. Secure random codes from 32-character alphabet (~40 bits) and 256-bit bearer tokens; constant-time comparison. No untrusted HTML or dynamic code evaluation in browser runtime. All concurrent state changes are serialized by a lock; duplicate, stale and invalid submissions rejected, including a submitted score field. Both pre-resolution snapshot and unauthorized API calls keep opponent answers/token absent.

**Limitations:** local code holders can join, capability tokens may be copied by a person with browser access, and any local same-origin code can call the API. No account authentication, TLS, distributed rate-limit/room state, anti-cheat/device identity, persistence, reconnection across profiles, abuse moderation, public room directory, audio chat or production network security. The two-client local proof is intentionally not exposed to the internet. Real release requires authenticated account-linked rooms, secure WebSocket/HTTPS, expiry/revocation, abuse controls, authoritative scoring audits, privacy rules, durable state/backups, staging load/security tests and explicit approval. Python standard-library server is not a production server.

## Visual system and tests

Consulted permanent design reference; original sword sprite, charcoal surfaces, stepped bevels, flat rows, integer pixel scale, shared OFL fonts. No new protected Minecraft assets/audio. Initial screenshots revealed automatic browser progress bar too saturated and low-contrast placeholder; re-rendered with restrained green bar and brighter placeholder. Compact mobile server row keeps answers/Ready visible above fold. History uses textual marks as well as color.

Run from repository root:

```sh
python master/games/duel/tests/test_duel.py
node master/games/duel/tests/browser.cjs
```

Browser test needs Playwright, a Chromium executable (`CHROMIUM` override), and local axe-core script (`AXE_CORE` override); snapshots default to /tmp/uc-duel-final or SCREENSHOT_DIR. Tests launch ephemeral loopback server and isolated browser contexts, not production. Use real desktop 1440×900, mobile 390×844; physical iOS Safari screen reader and network tests are not claimed.

## Verification record

- Python suite: eight test groups covering room creation and secure token separation, server-owned 10-round scores, simultaneous join/ready/answer races, unauthorized/future/stale/duplicate/score-injection rejection, timeouts, room/connection expiry and rate caps, no single-player start, HTTP Host/Origin/content-type/body/CSP/static allowlist and explicit health probe.
- Actual browser suite: two separate real browser contexts (desktop/mobile); concurrent join/ready and arithmetic answers, full server-scored 10:9 result with matching opposite perspectives, reload during play and after completion, unauthorized/stale/score-injection negatives, true 20-second unanswered round, other client disconnect at 25 seconds, abandoned result instead of a fake winner. All screenshots are real page views; no scripted simulated score.
- Nine axe scans across home, lobby, round, results (both widths) and disconnect, plus keyboard skip navigation. Automated shadows can leave inconclusive contrast values; manual foreground/background measurements: normal text 13.58:1, grey button 7.23:1 (hover 5.57:1), green primary 6.83:1 (hover 5.09:1), brighter placeholder 9.94:1, connected green 7.01:1, error 7.22:1, gold score 8.19:1, muted panel text 7.87:1. Roles for grouped player seats and timer are explicit. No claim of full WCAG compliance or physical assistive technology validation.

## Combined launcher and WebKit verification
The integrated review supports `python3 tools/serve-master-review.py --open --duels` (Windows: `py tools/serve-master-review.py --open --duels`). It starts an OS-assigned free loopback child port only with explicit opt-in, validates the exact service health response, and advertises the actual local duel link in Minigames only while the child is running. Closing the parent normally shuts down the child. A cross-port same-site navigation exception permits only the initial public document; API and asset requests remain same-origin, and framing is denied. Combined launcher test opened the verified local page and confirmed cleanup on parent termination. Full actual Linux headless WPE WebKit two-context match regression also passed (10:9, timeout, disconnect, reload, malicious requests, nine axe scans zero violations), in addition to Chromium. Not a physical iPhone Safari or public network test.
