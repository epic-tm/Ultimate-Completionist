# Today — next learning queue (review candidate)

Open `master/today/index.html` on the same origin as the integrated review. Choose an actual learning action without a timer, streak quota, calendar or fabricated AI suggestion. This is a separate **read-only, device-local** page, not a production release or account feature.

## Signals and priority

- **Ready now:** Recall's real `dailyQueue(state,{},now)` with active nonarchived cards/decks, due times, local day, introduced cards and actual configured new-card allowance. Shows a due review choice only when the current local queue says due. Academics uses its actual `UCLearning.status` for delayed checkpoint eligibility; eligible practice checks appear in due-time order. These are different meanings of “ready,” not a combined skill score, external verification, rank or grade.
- **Continue when ready:** learning paths with at least one logged step, but not all steps, show the first unchecked step from the current actual recipe. This respects out-of-order check-ins, never marks a step or claims performance. Likewise, a partially checked Handbook guide appears with its exact next unchecked authored milestone, most recent guide first; the link scrolls and focuses that checkbox without checking it. Completed and untouched guides are omitted. These are personal checkpoints, not verified skills. Started academic topics with incomplete independent/transfer practice are optional resume choices (selected active topic first). New Recall cards are optional and limited to the exact current global daily allowance; due cards are reviewed first. If the Recall library has never been saved, the page offers its normal library route, not made-up card counts.
- **Later checks:** actual pending academic checkpoint due date, explicitly not ready. A previously retained topic is omitted; there is no invented repeated schedule. Recall has its own FSRS scheduler.
- **Saved reading:** actual bookmarked public article/guide titles and routes. No inferred deadline or frequency.
- Large groups initially show a limited number of rows with explicit “Show all,” rather than a huge wall of cards. Nothing is hidden permanently.

Links open the existing normal module: Recall library (then Start review), exact Academics topic (then Retain tab for ready checkpoints), or selected path/knowledge entry, including a real existing Handbook checkbox anchor. The current module routes do not directly launch the Recall review or academic Retain stage, so the labels say what they actually do. The user can choose the destination and proceed normally; the queue itself writes no completion, progress, selection, due state or statistics. Refresh is explicit; time can pass between checking the queue and opening an item, and the original module is authoritative.

## Privacy and compatibility

The core reuses the strict Learning Records local-schema validator and calls `readLocal` only for `uc-master-recall-v1`, `uc-master-academics-v1`, `uc.master.trails.v1`, and `uc.master.knowledge.v1`. No discovery, broad storage dump, account/profile/Dailies/auth/game keys, network or remote queries. The page has a restrictive `connect-src 'none'` CSP, and no shared route/audio capture script. Local module state is validated in memory; no private card text, card media, deck titles, answers, attempt logs or unrelated records are rendered. Public lesson titles and bookmarked/path choices are shown only in the local browser. Missing/corrupt/unavailable records are reported separately and never treated as proof of zero progress. The queue intentionally has no account identity, synchronization, verified achievement credit, ranking or messaging. User clicks to normal module routes may trigger their ordinary local behaviors; no background mutation occurs on this page.

Current Recall validation includes grouped occlusion/legacy null compatibility through Learning Records. The academic status helper is reused as-is; this lightweight queue skips individual academic topics with over 5,000 attempts to avoid pathological repeated-attempt computation, and reports the omission rather than guessing. The full topic history remains untouched and can be opened in Academics. Unknown content IDs or incompatible module schemas fail closed. No actual user records were read during development/testing; fixtures use synthetic local records and real module APIs.

Design follows `docs/master/DESIGN-SYSTEM.md`; shared licensed original pixel assets and OFL fonts only. No added game art, audio, or third-party assets.

## Tests

```sh
node --test master/today/tests/core.test.mjs
CHROMIUM_PATH=/path/to/chromium AXE_SOURCE=/path/to/axe.min.js node master/today/tests/browser.cjs
# Actual WebKit strict-CSP functional run:
UC_TODAY_BROWSER=webkit UC_TODAY_NO_SCREENSHOTS=1 PLAYWRIGHT_BROWSERS_PATH=/path/to/playwright-browsers node master/today/tests/browser.cjs
# Separate isolated WebKit screenshot/audit harness (not product CSP):
UC_TODAY_BROWSER=webkit UC_TODAY_AUDIT_BYPASS_CSP=1 AXE_SOURCE=/path/to/axe.min.js PLAYWRIGHT_BROWSERS_PATH=/path/to/playwright-browsers node master/today/tests/browser.cjs
```

Unit fixtures use the real FSRS scheduler/ratings and academic log/status APIs. Browser fixtures track exact localStorage reads/writes, assert all four allowed keys and no writes on the queue, exercise empty, corrupt, refresh, expandable rows and actual destination routes. Tests use synthetic data only. WebKit's Playwright screenshot harness injects styles, so the strict-CSP functional test disables screenshot injection and the visual/axe audit uses an isolated context option; product policy stays strict.
