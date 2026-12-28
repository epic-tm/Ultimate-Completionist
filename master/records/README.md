# Learning Records — independent review candidate

Open `master/records/index.html` through the same HTTP origin as the learning review pages. This is a private device-local backup and restore chest, **not** an account-sync feature. It is not linked from production/main navigation. It reads no account credentials, profile, Dailies, achievement progress, auth token, or generic localStorage dump. It does not initialize cloud clients, make background sync calls, or award achievement/leaderboard credit. The page additionally sets a restrictive CSP (`connect-src 'none'`).

## Supported records

| Module | Exact storage key | Validation/merge |
|---|---|---|
| Knowledge & Handbook | `uc.master.knowledge.v1` | References current article/guide IDs and milestone bounds. Merge selected bookmarks and milestones by union, keeping the local last-opened entry. |
| Learning Paths | `uc.master.trails.v1` | Current path IDs and bounded step indices. Explicit merge is set union; a previously unchecked step can be restored. |
| Academics | `uc-master-academics-v1` | Current curriculum lesson IDs, timestamps, bounded scored attempts, grading and assistance flags. Merge disjoint topics or exact attempt-history extensions with same learnedAt; otherwise keep divergent local topics. |
| Minigames | `uc.master.games.v1` | Existing engine record validator, bounded local history; only exact ordered extensions merge. Divergent histories remain local, avoiding duplicate or invented record identities. |
| Ear Lab | `uc.master.ear.v1` | Actual game mode/level/variant enums, local date, score bounds and 100 record cap. Only exact ordered extensions merge; no fabricated identity or online score. |
| Strategy Arena | `uc.master.strategy.v1` | Actual catalog namespace, v1 dataset and variant/mode/level enums, UTC calendar date, bounded score and 100 newest-first records. Merge only exact prepend history extensions; capped rollover/divergence keep local. |
| Recall | `uc-master-recall-v1` | Existing FSRS-6 state validator and mergeBackup, strict owned fields and semantic normalization guard. Includes validated local image/audio/occlusion attachments where supported by Recall. A v1 card missing the newer occlusionGroup field is explicitly defaulted to null; all other fields must remain semantically identical. Grouped 2–8 sibling cards retain exact target/context rectangles, IDs, independent FSRS schedules and review logs; unknown nested fields reject the entire import. Divergent reviewed cards keep local schedules; the importer never plays media. |

This snapshot's exact schemas and content identifiers are supported. Strategy Arena is supported only through its exact catalog-defined namespace; it is never discovered automatically. Previous six-module Learning Records v1 manifests remain valid and do not touch omitted Strategy Arena data. Newer or incompatible schemas/content are rejected, not silently summarized as zero or discarded. A local module that cannot be validated is flagged and cannot be overwritten by this tool. A missing Recall validator blocks that module, not other compatible exports. Use the original module/version to inspect incompatible data. Do not copy arbitrary browser data into the record file.

## Manifest and workflow

UTF-8 JSON, maximum 20 MiB per file, with smaller per-module and nested structure/record limits. Exact root fields:

```json
{"format":"uc-learning-records-v1","version":1,"kind":"backup","createdAt":"2026-12-27T23:00:00.000Z","modules":[{"id":"paths","schema":"paths-local-v1","present":true,"data":{"geography":[0,1]}}]}
```

Only `backup` or `rollback` kinds; module IDs/schemas are fixed. Unknown fields, modules, duplicate modules, malformed shapes, incompatible content/versions, deep or oversize values reject the whole import. Absence (`present:false,data:null`) is permitted only in rollback files. Back up fewer modules at once if too large. No server reads these files; they are plaintext and may contain private study data and media. Keep them somewhere secure, rather than a communal folder.

1. Back up validated ready modules using the inventory.
2. Select a local file; inspect module counts. Every action defaults to **Keep local**. Restore missing, conservative merge or explicit replace are only offered if safe; a rollback may explicitly restore an original absent slot.
3. Prepare the exact plan; review before/after counts and merge notes. Close other learning-module tabs. Download its rollback file and confirm saving it, then type RESTORE. No change happens before these steps.
4. The plan is single-use, storage-instance specific, and rechecks every raw snapshot before writing. It verifies each write and final state. A quota/write failure attempts to restore precisely the prior raw snapshots for only its own writes, refusing to clobber concurrently changed records. It distinguishes full rollback from partial rollback or stale preflight. The downloadable rollback manifest preserves the validated semantic snapshot and original absent slots for later recovery.

localStorage has no cross-key atomic transaction or application-wide locking. A tab racing a check/write can still alter data; close other tabs and keep backups. Failed or unavailable storage can prevent rollback; retain the downloaded rollback file and review the reported unresolved modules. External file restore recreates equivalent validated JSON, not original whitespace; immediate in-memory rollback restores exact raw strings. This tool cannot recover information that had already been lost or corrupted. It intentionally does not automatically merge histories without stable event identity. The browser file download must actually be saved by the user; no claim is made that the file exists after clicking.

Account switching/consent, authenticated revision sync and eventual IndexedDB/large media are separate review systems. There is no user identity, cross-device ownership or encryption in these browser-local snapshots. Imports are personal learning records only, not verified evidence. No automatic import, account linking or public release is authorized. The design follows the shared review design system and existing licensed original icons/fonts; no new game assets added.

## Validation

From repository root:

```sh
node --test master/records/tests/core.test.mjs
CHROMIUM_PATH=/path/to/chromium AXE_SOURCE=/path/to/axe.min.js node master/records/tests/browser.cjs
# WebKit functional run, strict product CSP retained:
UC_RECORDS_BROWSER=webkit UC_RECORDS_NO_SCREENSHOTS=1 PLAYWRIGHT_BROWSERS_PATH=/path/to/playwright-browsers node master/records/tests/browser.cjs
# WebKit screenshot/audit harness (not product policy):
UC_RECORDS_BROWSER=webkit UC_RECORDS_AUDIT_BYPASS_CSP=1 AXE_SOURCE=/path/to/axe.min.js PLAYWRIGHT_BROWSERS_PATH=/path/to/playwright-browsers node master/records/tests/browser.cjs
```

Browser tests use synthetic local records, actual file download/import, per-module review, explicit restore, quota-failure rollback and stale-preview simulation. An unrelated auth/profile/dailies sentinel is checked and all storage accesses tracked; no production requests. Fixtures include Recall media/occlusion and a new card. Desktop/mobile screenshots include export, inspect, exact plan and restored outcome. Browser testing does not touch real user records. Actual Safari/iPhone, cross-tab races and device-specific quota conditions still require controlled release validation.

Visual review iteration: mobile initially showed the download action only after the entire inventory and help card. Moved the action beside the selection tools with a compact privacy note, corrected singular counts, disabled scanning and file selection until validators initialize, and re-rendered. File picker, exact restore plan, checkbox/typed confirmation and recovery retain large touch targets; no assets or production policy changed. Playwright's WebKit screenshot harness itself injects a temporary stylesheet rejected by the strict page CSP. The independent WebKit functional run therefore omits screenshots and keeps CSP enforced; the separate screenshot/audit run bypasses CSP in the isolated test context only. It never changes production HTML.

Grouped Recall compatibility requires the Recall media/occlusion implementation (commit a953478 or equivalent). The backup-only delta adds strict occlusionGroup metadata and nested rectangle shapes, delegates group consistency and schedule validation to Recall, and explicitly permits only the missing legacy field to default null. Legacy local snapshots are not modified merely by scanning or exporting. Direct file imports may contain old ungrouped cards alongside new grouped siblings. The backup manifest format remains v1. ZIP/TSV imports are handled by Recall; this tool only accepts actual validated local Recall state.

Strategy Arena compatibility requires its real catalog module (commit 0be9eae or equivalent). Records are unverified local practice results, not online rating, evidence or achievement completion. Existing six-module manifests still parse, and absent module entries preserve all omitted local data. Exact prepend-only extension merge does not infer duplicate identity when a bounded history rolls over.

The seven-module inventory uses more compact desktop rows without shrinking the 44px checkbox target; mobile layout and primary backup action remain unchanged.

World Explorer result edition compatibility: exact schema-1 rows may carry the bounded optional `contentVersion` for World Explorer only. Preserves absent historical edition, 195-entry recognition and 195-entry typed capital recall without rewriting labels or record order. The old validator incorrectly rejected real versioned world records. Unit and actual Chromium/WebKit UI export, merge and rollback preserve old/current/typed summaries; arbitrary extra fields such as raw typed answers and malformed version strings are rejected. No licensing/verification/rank or cloud sync claim.
