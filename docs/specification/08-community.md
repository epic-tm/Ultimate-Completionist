# Community, accounts, security & private content

> Stage 0 draft, based on the owner-supplied 28 Dec 2026 roadmap. REQUIRED / PROPOSED / RESEARCH / DEFERRED / OPEN labels remain as supplied; no proposal is promoted by this copy.

### 8.1 Small community, public knowledge (REQUIRED direction)

Invite-only registration for a controlled community of Epic and invited people. Main Ultimate Completionist website is the integrated experience; do not force members to use a separate user-facing site for friends, account functions or private arcade. The main GitHub repository remains public. Intended public access: approved Library/achievement content, public-facing training tools and public profiles as permitted. Members have synced progress, personalised dailies, themes and friend features. Private Arcade may be available only to approved members in a later update. Public educational access is free. No social feed, follower-count economy or replacement for Discord.

### 8.2 Architecture and permissions (RESEARCH before build)

Existing repo already has Supabase-related planning/integration; inspect actual migrations, policies, client config, environment and current deployment. Propose a secure architecture that separates static public files, authenticated backend and restricted assets. A public GitHub repo/Pages cannot enforce access to its bundled static files using client-side checks. Hiding a link, CSS or an obscured URL is not security. Public repo may contain public UI and permitted assets, never private content, confidential permission documents, invitation secrets, service keys or private user data.

Consider separate private storage/hosting or private source repository with server-validated access integrated seamlessly into the main experience. Private assets never committed to public Git (including history), bundled into public builds, indexed by search or accessible through direct URLs without appropriate authorisation. Short-lived authorised access, revocation and caching behaviour must be tested. An invitee can still copy any content delivered to their device; don't promise absolute secrecy. Public-source licence and asset redistribution permissions must be compatible with the public repo. If owner permission terms are confidential, record non-sensitive references/public scope and store proof privately.

### 8.3 Account model and admin

- Founder-issued single-use invitation, optional expiry, secure token handling, rate limits, revocation, no open registration bypass. Research correct auth flow and use official platform security guidance; consume invitations atomically.
- Immutable internal account IDs, persistent unique member numbers, changeable unique usernames, reserved names and safe normalisation. Race-safe numbering and migration; never trust client-claimed roles.
- Identity/access policies at server and database/storage level (Supabase RLS or equivalent). Least privilege: guest, member, friend/arcade permissions, trusted reviewer where needed, founder/admin. Service credentials server-only; redact logs and rotate if exposed.
- Founder admin panel: member/invitation management, permission changes, account suspension, achievement evidence review, honorary badges, content management, system status and audit log. Enforce server-side authorisation for every action and keep sensitive audit/evidence data private.
- Friends list, profile discovery by handle/member ID, match invitations and optional shared challenges/recent achievement announcements. Keep small and useful; research abuse reporting, blocking and moderation when applicable.
- Account-linked completion, bookmarks, Recall, Dailies, game records and cosmetic data sync across PC/iPhone. Design offline/local migration and conflict resolution, backing up/exporting and restoring data. Test against data loss and stale overwrite.
- Minimise personal data and avoid publishing learning history, precise location, sensitive routines or private evidence. Establish data retention/deletion, consent and user controls appropriate to a small community including younger members. Review applicable privacy requirements before opening access.

### 8.4 Security approval

Use test accounts and non-production/staging infrastructure. Negative tests: uninvited user, expired/reused invite, impersonated founder, unauthorised API calls, cross-account reads/writes, direct private asset URL, revoked user, public bundle/repository secret scan, object-storage access, session expiry, concurrent invite/ID assignment and local-to-account migration. Document results and unresolved risks. No security-sensitive production changes, paid services or publishing restricted assets before approval.

---
