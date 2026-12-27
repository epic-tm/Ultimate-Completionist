# Independent privacy hotfix — review candidate only
27–28 December 2026 · latest main baseline e83a29c · read-only production function metadata verified; no user rows, writes or deployment

## Finding
Source inspection of `supabase/migrations/20261226194500_uc_public_profile_progress.sql` shows `uc_social.visible_progress` accepts records with numeric metric IDs 0–36 and returns **metric ID, recorded value and date** from each member's quest save to the public profile RPC. It does not distinguish the original account owner from another viewer. The current `profile.js` metric list maps these IDs to the following sensitive measurements and study activity:

| ID | Measurement or study activity | Value exposed in baseline |
|---:|---|---|
| 1 | VO2 max | ml/kg/min, date |
| 14 | Resting heart rate | bpm, date |
| 30 | Pages read | count, date |
| 31 | Hours studied | hours, date |
| 34 | Language lessons | count, date |

The exposure was reproduced using **synthetic fixture data only**. An independent metadata-only production check below verifies the deployed helper and public call chain; no real account records were inspected, copied, or requested. The baseline intentionally exposes public identity, achievements, aggregate dailies and public accomplishments. The narrow candidate does not change those contracts or the broader community rollout.

## Proposed fix
`review/public-record-privacy-hotfix.sql` replaces **only** the existing aggregate function body within a transaction. It adds a single predicate to the record query: the caller authenticated by the existing JWT (`auth.uid()`, not the security-definer's database role or any user-supplied ID) sees their own records; anonymous and every other signed-in viewer receive no rows for those five IDs. Match metric text rather than casting malformed data. It first checks an unmodified expected function-body marker, source query and inaccessible direct helper ACL. It verifies function identity, owner, security mode, volatility, configuration and ACL are unchanged after replacement. It ends in **ROLLBACK** and is deliberately outside automatic migrations. Repeated application or an unexpected definition aborts for manual review.

Preserves all legitimate existing public record categories outside those five IDs (e.g., chess Elo, running times, typing speed, creative accomplishments), achievement entries/slots/titles, approved evidence results without private proof, public posts, and daily aggregate counts. No record, progress, account, claim, award, audit or catalogue row is rewritten, deleted or backfilled. The user's own authenticated `self` response and direct profile lookup retain all their private records. Founder/Admin management and evidence authority are unaffected; a staff member looking at **someone else's public profile** gets the same redaction because this is not a private admin read.

The broader staged community privacy candidate can still implement explicit visibility/record sharing, new-member privacy defaults, rank and block controls; this hotfix has **no dependency** on that feature and can be evaluated independently. It does not redact all other lifetime metrics, remove published achievement values, opt accounts out of public identity, or make daily totals private. Those are distinct profile-policy decisions. This is not a guarantee of total anonymity or privacy.

## Read-only production metadata verification
**27 December 2026, 22:36 UTC:** the already-connected Supabase project named `ultimate-completionist` matched the exact project reference in the repository's `sync.js`. Its status was active/healthy (PostgreSQL 17). A single read-only SELECT inspected `pg_catalog.pg_proc` and language/function privilege metadata; it computed source hashes/marker booleans inside the database and returned only those safe metadata values. It **did not invoke any application function, query account/quest/profile/evidence rows, read credentials, run a migration, or modify anything**.

- `uc_social.visible_progress(uuid,jsonb)` exists, owner `postgres`, SQL, STABLE, SECURITY INVOKER, JSONB return, empty search path. Effective EXECUTE for anon/authenticated/PUBLIC is false.
- The deployed function's raw source body MD5 is `a887630dd4157f626bdcc9b98bcf254d`, **identical** to the source body extracted from the repository migration `20261226194500_uc_public_profile_progress.sql`. All expected query/metric/date markers matched exactly; date marker occurred once, proposed redaction guard was absent.
- `public.uc_social_api(text,jsonb)` is a postgres-owned SQL SECURITY INVOKER with empty search path; `uc_social.dispatch(text,jsonb)` is a postgres-owned PL/pgSQL SECURITY DEFINER with empty search path. Both are executable by anon/authenticated, not by PUBLIC. Metadata confirms the public RPC calls dispatch and dispatch's profile construction invokes the existing aggregate helper. `auth.uid()` exists. This confirms the public code exposure path without retrieving a user's record or asserting whether anyone has actually recorded these metrics.
- No discrepancies with the narrow candidate's function-body/ACL preconditions were found. The hotfix is not applied. Metadata equivalence is independent of real PostgREST/JWT/caching behavior; authenticated staging HTTP tests and explicit approval are still required before release.

## Verification
- Disposable actual PostgreSQL engine via PGlite 0.3.14 (Apache-2.0, ephemeral test dependency): `node tests/master-privacy-hotfix-pglite.mjs` after installing the pinned package; no network or production connection during execution. Tests use synthetic users, original migration baseline and actual approved 263 additions, explicit fixture substitutes for missing repository schema details. The unused signup digest stub fails closed (not a cryptographic implementation); this hotfix does not alter signup.
- Synthetic baseline public profile returned all 37 valid metric records including study. Inside candidate transaction: anon, another signed-in account, Founder and Admin public lookups (UUID and sequential player ID) return exactly 32 valid records, omit all five IDs, and preserve selected public accomplishments and non-record profile fields. The owner retains all 37 records via `self`, public player number and UUID while authenticated. Malformed fixture record rows remain excluded. Direct access to the private helper denied; existing private Founder/Admin management and evidence paths preserved.
- Deterministic before/after hashes of **members, quest saves, claims, awards, catalogue, public posts, original aggregate function and original dispatch** match following rollback. No data or function was left changed in the disposable fixture.
- Full PostgreSQL 16 independent CI workflow `.github/workflows/master-privacy-hotfix.yml` prepared to run `tests/master-privacy-hotfix-sql.test.sh` (includes earlier staging tests with actual pgcrypto extension). A real CI/staging run remains required if not yet independently verified; PGlite does not validate production PostgREST/JWT/caching parity.

## Release gate
1. The deployed helper's source hash and privilege preconditions match the reviewed baseline (metadata only, above). Reproduce and recheck in an **authorized staging** database, and stop for an unexpected definition or unauthorized exposure via another endpoint; recheck live metadata immediately before any separately approved production release.
2. Run full PostgreSQL fixture and real staging Supabase sign-in/anon/public/profile/own profile/staff management tests over the actual HTTP RPC, including separate sessions and any proxy/cache behavior (no private response shared across identities). Verify main release remains compatible.
3. Obtain Epic's explicit approval to create and apply a reviewed production migration. Keep this file unchanged as rollback-default review candidate; do not place it into automatic migrations or run it against production.
4. Preserve data and avoid restoring the vulnerable public-record response if a production rollback is needed. A safe rollback disables non-owner record output until corrected rather than re-exposing personal metrics.

References for PostgreSQL and Supabase function permission architecture:
- https://www.postgresql.org/docs/current/sql-createfunction.html
- https://supabase.com/docs/guides/database/functions
- https://supabase.com/docs/guides/api/securing-your-api
