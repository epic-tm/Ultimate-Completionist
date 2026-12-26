# Ultimate Completionist — constellation catalogue v1

The active catalogue consists of 166 counted accomplishments across seven domains and a shared Convergence Core. The automatically derived final node, The One Who Remained Human, does not count towards its own requirement. The Founder-only release gate is unchanged.

- The canonical full data and fixed positions are in `catalogue-v2.json`. The client bundles the exact same definitions in `achievement-data-v2.js`.
- `achievements-v2.html` is the account-aware achievement iframe. Compact and expanded use separate fixed coordinates, with pan, pinch, search and a catalogue view.
- The previous 98 entries and their seven-tier progress are accessible in the Legacy archive. Existing localStorage identifiers, player IDs, accounts, quest saves, evidence, title awards, and historic trophy slots are not deleted. New IDs are distinct. Legacy completion is not automatically credited if new verification criteria differ.
- The seven-domain profile radar excludes the Core; overall completion includes it. Every counted node can be self-tracked, while evidence verification is a separate existing workflow.
- Supabase release SQL was applied in production and is recorded in `supabase/migrations/20261226214342_achievement_constellation_v2.sql`. It extends the existing read-only catalogue constraints, appends the 166 rows without modifying the existing 98 definitions, and extends the existing title allowlist without changing authorisation. Applied after the successful desktop/mobile Chromium run. Verified 98 unchanged legacy definitions plus 166 new definitions, unchanged existing member/quest/claim counts, and denied authenticated catalogue insertion.
- Run `node tests/catalogue.test.cjs` for catalogue and progress checks. GitHub Actions runs desktop and mobile Chromium tests with screenshots. Both browser and database checks passed before release.

Proposed achievement criteria, difficulty ratings and verification protocols are carried over from the full catalogue draft, not independently scientifically validated.
