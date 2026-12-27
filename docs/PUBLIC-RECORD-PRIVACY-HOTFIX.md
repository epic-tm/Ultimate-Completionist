# Independent privacy hotfix — review candidate only
27–28 December 2026 · latest main baseline e83a29c · no production database access or deployment

## Finding
Source inspection of `supabase/migrations/20261226194500_uc_public_profile_progress.sql` shows `uc_social.visible_progress` accepts records with numeric metric IDs 0–36 and returns **metric ID, recorded value and date** from each member's quest save to the public profile RPC. It does not distinguish the original account owner from another viewer. The current `profile.js` metric list maps these IDs to the following sensitive measurements and study activity:

| ID | Measurement or study activity | Value exposed in baseline |
|---:|---|---|
| 1 | VO2 max | ml/kg/min, date |
| 14 | Resting heart rate | bpm, date |
| 30 | Pages read | count, date |
| 31 | Hours studied | hours, date |
| 34 | Language lessons | count, date |

This finding was reproduced using **synthetic fixture data only**. No real account records were inspected or copied, and live production schema/data have not been independently queried. The baseline intentionally exposes public identity, achievements, aggregate dailies and public accomplishments. The narrow candidate does not change those contracts or the broader community rollout.

## Proposed fix
`review/public-record-privacy-hotfix.sql` replaces **only** the existing aggregate function body within a transaction. It adds a single predicate to the record query: the caller authenticated by the existing JWT (`auth.uid()`, not the security-definer's database role or any user-supplied ID) sees their own records; anonymous and every other signed-in viewer receive no rows for those five IDs. Match metric text rather than casting malformed data. It first checks an unmodified expected function-body marker, source query and inaccessible direct helper ACL. It verifies function identity, owner, security mode, volatility, configuration and ACL are unchanged after replacement. It ends in **ROLLBACK** and is deliberately outside automatic migrations. Repeated application or an unexpected definition aborts for manual review.

Preserves all legitimate existing public record categories outside those five IDs (e.g., chess Elo, running times, typing speed, creative accomplishments), achievement entries/slots/titles, approved evidence results without private proof, public posts, and daily aggregate counts. No record, progress, account, claim, award, audit or catalogue row is rewritten, deleted or backfilled. The user's own authenticated `self` response and direct profile lookup retain all their private records. Founder/Admin management and evidence authority are unaffected; a staff member looking at **someone else's public profile** gets the same redaction because this is not a private admin read.

The broader staged community privacy candidate can still implement explicit visibility/record sharing, new-member privacy defaults, rank and block controls; this hotfix has **no dependency** on that feature and can be evaluated independently. It does not redact all other lifetime metrics, remove published achievement values, opt accounts out of public identity, or make daily totals private. Those are distinct profile-policy decisions. This is not a guarantee of total anonymity or privacy.

## Verification
- Disposable actual PostgreSQL engine via PGlite 0.3.14 (Apache-2.0, ephemeral test dependency): `node tests/master-privacy-hotfix-pglite.mjs` after installing the pinned package; no network or production connection during execution. Tests use synthetic users, original migration baseline and actual approved 263 additions, explicit fixture substitutes for missing repository schema details. The unused signup digest stub fails closed (not a cryptographic implementation); this hotfix does not alter signup.
- Synthetic baseline public profile returned all 37 valid metric records including study. Inside candidate transaction: anon, another signed-in account, Founder and Admin public lookups (UUID and sequential player ID) return exactly 32 valid records, omit all five IDs, and preserve selected public accomplishments and non-record profile fields. The owner retains all 37 records via `self`, public player number and UUID while authenticated. Malformed fixture record rows remain excluded. Direct access to the private helper denied; existing private Founder/Admin management and evidence paths preserved.
- Deterministic before/after hashes of **members, quest saves, claims, awards, catalogue, public posts, original aggregate function and original dispatch** match following rollback. No data or function was left changed in the disposable fixture.
- Full PostgreSQL 16 independent CI workflow `.github/workflows/master-privacy-hotfix.yml` prepared to run `tests/master-privacy-hotfix-sql.test.sh` (includes earlier staging tests with actual pgcrypto extension). A real CI/staging run remains required if not yet independently verified; PGlite does not validate production PostgREST/JWT/caching parity.

## Release gate
1. Compare deployed function definition/ACL against expected repository baseline using **authorized staging** first. Stop for unexpected definitions or any unauthorized exposure via another endpoint.
2. Run full PostgreSQL fixture and real staging Supabase sign-in/anon/public/profile/own profile/staff management tests over the actual HTTP RPC, including separate sessions and any proxy/cache behavior (no private response shared across identities). Verify main release remains compatible.
3. Obtain Epic's explicit approval to create and apply a reviewed production migration. Keep this file unchanged as rollback-default review candidate; do not place it into automatic migrations or run it against production.
4. Preserve data and avoid restoring the vulnerable public-record response if a production rollback is needed. A safe rollback disables non-owner record output until corrected rather than re-exposing personal metrics.

References for PostgreSQL and Supabase function permission architecture:
- https://www.postgresql.org/docs/current/sql-createfunction.html
- https://supabase.com/docs/guides/database/functions
- https://supabase.com/docs/guides/api/securing-your-api
