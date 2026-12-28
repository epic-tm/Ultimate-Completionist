# Dependency-based implementation and release roadmap

> Stage 0 draft, based on the owner-supplied 28 Dec 2026 roadmap. REQUIRED / PROPOSED / RESEARCH / DEFERRED / OPEN labels remain as supplied; no proposal is promoted by this copy.

### 10.1 Rules of delivery

**Do not build the entire platform in one pass.** Establish the source of truth first, approve the design foundation, prove a small set of complete vertical slices, then expand. Work on small focused review branches from a verified base; preserve production until explicitly approved. No forced merges, force pushes, destructive rewrites or uncontrolled schema migrations. Integrate approved work into main only after Epic explicitly authorises the merge/release; this consolidated roadmap is not such authorisation. No extra feature invention just because something looks impressive or a tool makes it easy.

Release stages are dependency-based, not time estimates or promises. A task may be researched in parallel if it doesn't change production or conflict with another branch; only merge approved work in an integrated order. Use the existing repository's actual build/deployment workflow, not an assumed framework change. Any new service/cost, access change, significant architectural replacement, permission issue or conflict is an owner decision.

### Stage 0 — Baseline, specification and reconciliation (FIRST)

**Goal:** one durable source of truth; understand what already exists, distinguish it from proposals.

1. Audit repository main, review branches, commits, files, reports, current deployment and dependencies using read-only methods.
2. Determine which source files, content, assets, data stores and stable IDs are canonical. Compare review/master-platform and review/definitive-achievements. Recover exact calibration definitions and prior approved UI decisions; inventory which features are working versus prototypes versus promises.
3. Re-run relevant existing tests and record missing environment dependencies; create a minimal local preview. Review actual screenshots, compare current desktop/mobile layouts. Don't report a browser or gameplay test as performed if the environment cannot perform it.
4. Create review-branch specification files (suggested structure in section 11) and change/decision register. Record status and outstanding owner questions; don't silently turn proposals into confirmed decisions.
5. Produce migration map, provisional dependency plan, security/privacy/data audit, licences/assets inventory, research backlog and rollback options. Confirm the scope of Minecraft asset permission and access to authentic assets; gather visual references from Epic when necessary.
6. Establish quality gates and evidence format. Preserve all relevant existing work, including curated learning data and local data; check actual current state before changing it.

**Exit gate:** Epic sees baseline, spec files, branch/feature reconciliation and an honest proposal for the next stage. Nothing merged/deployed. Missing evidence is explicitly noted. Resolve blockers or ask for approval, not guessed answers.

### Stage 1 — Design foundation (BEFORE redesigning pages)

**Dependencies:** Stage 0; documented/verified permission and authorised asset availability for visual demonstration.

- Materialise all permissible authentic interface assets and record manifest entries; avoid unauthorised assets/public redistribution. Build reusable components and a review gallery.
- Demonstrate main menu, advancement tree, server list, bookshelf/book reader, dailies, profile components on desktop/mobile. Include theme switching, font/spacing/shadow, real interaction states, motion, audio and reduced-motion behaviour.
- Use actual reference-side-by-side images, short recordings and real preview. Record performance, readability, accessibility, known deviations.
- **Exit gate:** Epic approves visual direction and reference fidelity before existing pages are redesigned. Correct any unapproved approximations. No mass rollout.

### Stage 2 — Platform foundation, data & security

**Dependencies:** Approved design system; Stage 0 architecture/security review.

- Implement shared navigation/components, stable data schema and versioned migrations, account/invite/admin protections, public/private routing, account sync and offline/local migration in a staging environment.
- Set up theme preference persistence, reliable date/time model, records storage independent of capped history, backup/export and conflict-safe changes. Preserve existing functionality and avoid data loss.
- Define shared APIs: content IDs, achievement IDs, evidence levels, learner progress, recall items, game records, Dailies links, cosmetics/profile fields and access control. Use separate private storage/hosting where required.
- **Exit gate:** anonymous guest, invited member and founder flows; negative security tests; local-to-account migration and cross-device save/restoration proven. No production secrets or private assets in public code. Approval before touching live auth or schema.

### Stage 3 — Achievements and external ranking research

**Dependencies:** approved canonical catalogue reconciliation, design and data foundation. Ranking research can begin earlier read-only.

- Apply only approved catalogue changes, keep domains/advancement tree, redesign icons and verify link/ID integrity. Implement mobile/desktop navigation, completion logic and evidence types. Agree hidden/version/completion rules and final title mechanics before release.
- Deliver external standing dossier separately; choose/approve methodology before showing any researched estimates. Until then use honest unavailable state. Global Ranking replaces Tier when valid, not arbitrary fallback.
- **Exit gate:** every published requirement meaningful and traceable to approved catalogue; all stable IDs and guides reconcile; no fabricated rank; screenshot/interaction proof, completion/evidence/migration tests and owner approval.

### Stage 4 — Library shell, learning engine and initial representative books

**Dependencies:** Stages 1–3 interfaces/contracts and approved content requirements; public/guest access and user-progress sync.

1. Create bookshelf gallery/search/My Bookshelf/deep links and responsive reader; simple progress resume, accessible media and optional content/advanced tools.
2. Preserve/improve original Recall engine; low-friction default, validated scheduling and review state, no unnecessary typing. Implement practice vs challenge abstractions, generator validation where appropriate, revision/content schemas.
3. Complete representative vertical slices: e.g. flags/capitals (recall), juggling (skill), circular motion (concept and generator), Japanese (blended), ASL (video-first, verified resources), mental development (actionable habit support). Candidate slices, not new catalogue mandates.
4. Show real original lessons, actual resources and rationale, retention cards/exercises, error handling, independent assessments, and linkage to achievements. No dummy content disguised as finished education.
5. Publish only validated books as free educational content. Expand confirmed 12 language pathways, general knowledge, skills, Academics and other approved books in batches after quality review. Roadmap scope is comprehensive; first release need not contain every book.

**Exit gate:** learner can start, understand, practise, recall, assess, leave/return and retain progress on desktop/iPhone; source and resource audit, representative learner tests and independent quality review. Owner approves before content mass-generation. Report exact available and incomplete content, no inflated counts or unverified learning claims.

### Stage 5 — Minigames

**Dependencies:** approved exact roster; shared learning, data, design and verification standards.

- Preserve server-list style; implement redesigned World Explorer, Memory Arena, Maths Rush and Ear Lab; decide Knowledge/Strategy/candidates based on value. Remove Type Battle and Reflex Lab from playable roster without destroying relevant achievement evidence/history; supply useful links.
- Practice vs challenge, fresh valid stimuli/questions, simple reveal/feedback, meaningful weak-item progress, long-lived PBs, mobile controls, real audio and clear evidence boundaries.
- Add multiplayer only when actual secure remote clients can complete games consistently; otherwise mark as deferred, not live.
- **Exit gate:** each game individually played and inspected, screenshots/videos, engine tests, record persistence/timezone tests, mobile touch/audio tests, approved roster, no unsupported scores qualifying as achievements.

### Stage 6 — Dailies

**Dependencies:** account and time models, Library deep links and actual linked activities.

- Build configurable ordered morning/night routines shown at user-set times; flexible daytime quests; separate Streaks tab, simple edit/reorder/templates, manual access for unfinished windows, durable history. Connect directly to next learning item without forcing new navigation.
- Simulate actual everyday use across devices; time windows, DST/midnight, sync, missed days, rest and task recurrence. Reduce tracking burden and no attendance checkbox.
- **Exit gate:** Epic approves personal example routine and phase switching; no data loss, duplicate tasks or forced all-day list; low-friction daily use.

### Stage 7 — Profile, community and administration

**Dependencies:** account/security, achievement progression, records and UI contracts. Admin access control is foundational in Stage 2; full owner workflow here.

- Public profile, privacy-separated personal views, permanent member ID, namecards, avatar decorations, status, titles, badge award, theme accents throughout site, trophy and record showcase, correct actual stats/heatmap, downloadable/shareable achievement cards where approved.
- Founder invite/member management, verification audit, permissions, friend discovery and meaningful invitations. No infinite feed; small community. Integrate private arcade entrance only if separately approved and actual access controls exist.
- **Exit gate:** truthful rendering, mobile profile proof, authenticated admin actions and role-negative tests, public/private boundary review; approval. Ranking remains explicitly unavailable if research not complete.

### Stage 8 — Integration, quality and independent release review

- Integrate approved branches into a staging/review candidate. Confirm unchanged features and data survive migrations; compare all pages to approved component foundation; test actual end-to-end flows and real learning/play.
- Regression tests, device/browser matrix (particularly Epic's iPhone and desktop), accessibility, performance, reduced motion and muted state, long-term record/Recall persistence, content correctness/licences, security/privacy, links, error and empty states, rollback and export/restore.
- Document unresolved issues and severity. Independent reviewer inspects actual source/data, runs tests where possible, compares actual screenshots and playable preview. Report unavailable tooling rather than falsely certifying. Epic approves each sign-off.
- **Release blockers:** broken auth/access control/private-data exposure, lost progress, misleading evidence or ranking, unapproved visual substitutions, non-functional core flows, incorrect published essential material/tests, missing permissions for included assets, or unsafe guidance. Deferrals must be explicit, not disguised as working features.
- **Exit gate:** a release candidate with clear supported scope, reproducible build/tests, migration/backup/rollback plan, known limitations and independent review. Explicit owner approval required to merge/deploy.

### Stage 9 — Version 1.0 and content expansion

On approved release, merge the approved candidate to main through the agreed workflow, publish only authorised assets/content and deploy only when Epic requests/approves it. Verify the actual live state and security after deployment without claiming more than was tested. Keep versioned changelog, content and catalogue editions, rollback path, update notes.

**Minimum meaningful V1:** approved and coherent menu/design, functioning invite-only integrated account model with intended public content, core achievement progression, working Library/book/learning/Recall foundations with quality-approved books, agreed playable training games, time-aware Dailies and accurate profile/trophy showcase. Rank may remain unavailable if no defensible methodology exists; explicitly disclose any owner-approved deferrals. Full language and knowledge expansion can follow. Arcade/crossover concept and more sophisticated multiplayer or cosmetics may follow only after main experience is reliable. No calendar deadline promises without resource/effort assessment.

---
