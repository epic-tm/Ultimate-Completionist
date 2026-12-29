# Achievement sprite pack: review workflow

**Status: ten owner-approved achievement sprites and seven separately owner-approved primary domain icons, not a finished replacement pack.** This is an isolated review implementation, not a production release. The exact approved bytes are preserved in two separate ledgers. Overview, the derived final title and all other achievement/skill-root artwork remain original provisional rendering. Full pack art continues separately; no unapproved new asset is loaded.

Consult [SPRITE-STYLE-GUIDE.md](SPRITE-STYLE-GUIDE.md) before working on any sprite. Strong, legible silhouettes at normal frame size matter at least as much as visual coherence; the guide summarizes the actual Minecraft Java texture comparisons and independent blind AI observations. Human owner review is the approval gate, not a generated score.

## Stable binding and fallback

* Each artwork is native transparent 16×16 RGBA with binary alpha, its exact original bytes stored as `assets/achievement-icons/items/<stable-achievement-id>.png`. The reviewed manifest records ID, domain, semantic definition, filename, SHA-256, motif and provenance. Two distinct calibration hash ledgers protect the ten approved achievement files and seven primary domain files.
* `tools/sprite_pack.py build` generates an allowlisted data script; both entry pages use its manifest-hash cache version. Each runtime image URL also includes its own file-hash version. The resolver accepts only the expected path and safe ID; never substitutes artwork by shared symbol or guesses a filename.
* `achievement-sprites.js` validates the current node against the manifest's requirement, verification, kind, hidden and counted fields, plus domain. Title-only edits permit reuse and are reported by audit. Changes to substantive fields or a removed/retired ID require explicit re-review; old rendering remains in place. A failed image decode also falls back to original artwork rather than a blank square. Do not equate fallback with remastered coverage.
* The same resolver is used by advancement compact/expanded/list/search/tooltip/detail, and current profile trophy tiles, picker, public history and domain-navigation art. Historical rows and unmapped achievements retain their original shared icon. The historical archive and Handbook (which presently contains text links, not achievement sprites) remain unchanged. Preserve current hidden-achievement gating; static public repository assets do not themselves guarantee secrecy.
* Overview navigation, seven domain roots and each ordinary domain skill root are separate scoped entries in `manifest.roots`, not counted achievements. Seven primary domain scopes now have exact approved root/tab artwork; the other root scopes, including overview and skills, retain original provisional symbols until individually reviewed. Convergence has no separate tab.
* Original catalogue, achievement IDs, progress/storage, verification, approved framing assets, typefaces, exact stone texture and profile layout are unchanged.

## Before drawing a new batch

1. Obtain the reviewed catalogue snapshot and a stable list of active IDs with exact requirements. Review material changes to approved IDs before reusing a sprite. In a separate scratch workspace, select a coherent group of approximately 15–24 IDs; choose recognisable, distinct motifs tied to accomplishments, not recycled skill symbols or number stamps.
2. Study matched genuine Java sprites at native and in-game size (local authorized references only). Make original native artwork. Review at literal 16px, normal 32px item within exact 52px supplied frame, enlarged nearest-neighbour scaling and dark charcoal. Revisit ambiguous silhouettes rather than polishing the wrong object.
3. Independently test legibility with fresh reviewers: shuffled opaque labels; actual-size framed items *first*, enlargement second; include authorized genuine controls separately. Record guesses, confidence, clarification and subjective style fit. These are qualitative diagnostics, not a statistically representative experiment. Only share the unlabeled images with reviewers, retain mapping separately, and do not distribute genuine references in the original-art package.
4. Iterate and obtain actual owner approval for the specific candidate artwork, not just a generic motif or prior style direction. Record exact approved hashes and the exact catalogue snapshot against which they were assessed.

## Commands (isolated review checkout)

Python 3 with Pillow required for pack tools, and Playwright Python with a local Chromium/WebKit browser for actual-page tests.

```sh
python tools/sprite_pack.py audit --report /private/review/asset-audit.json
python tools/sprite_pack.py audit --catalogue /private/review/candidate-catalogue.json
python tools/sprite_pack.py build
python tools/sprite_pack.py contact --out /private/review/contact --batch 20
python tools/sprite_pack.py blind --out /private/review/blind --batch 24 --controls /private/references/item1.png /private/references/item2.png
python tools/sprite_pack.py package --out /private/review/original-sprites.zip
node tests/sprite-pack.test.cjs
python tests/sprite-pack-browser.py --engine chromium --screenshots /private/review/chromium
python tests/sprite-pack-browser.py --engine webkit --screenshots /private/review/webkit
```

The audit accepts a full candidate catalogue JSON with `achievements` and `domains`, not an additions-only overlay. Material changes, duplicates, unmanifested PNGs, wrong bytes, unsafe paths, non-native dimensions and fractional transparency are blockers; palette/occupied area metrics are informational, not visual acceptance. `--require-complete` must succeed before any finished achievement pack is claimed: every active ID including the derived final title needs distinct, valid reviewed art. Root art coverage is a separate navigation acceptance gate. On this partial calibration set, strict completion intentionally fails. The runnable catalogue review regenerates using the same stable-ID resolver and labels the remaining artwork provisional.

Approved batches can be staged using `python tools/sprite_pack.py stage-approved --source /private/review/approved-native --approval /private/review/approved-batch.json`. This requires an actual owner approval record, current catalogue SHA-256, exact ID/domain/semantic mapping, subject, material cues, provenance and file SHA-256 for each sprite. The approval JSON shape is:

```json
{
  "catalogue_sha256": "<SHA-256 of exact reviewed catalogue-v2.json>",
  "approval_status": "owner-approved",
  "approval_record": "<actual owner review reference>",
  "sprites": [{
    "id": "<existing active stable ID>",
    "domain": "<current domain ID>",
    "semantic": {
      "requirement": "<exact current requirement>",
      "verification": "<exact current verification>",
      "kind": "<current kind>",
      "hidden": false,
      "counts": true
    },
    "sha256": "<exact approved original PNG SHA-256>",
    "subject": "<recognisable object motif>",
    "material_cues": "<distinct material rendering choices>",
    "provenance": "<original artist/source details>"
  }]
}
```

Files are named `<id>.png` within the source directory. The tool validates the whole batch before copying any file and never silently overwrites a reviewed ID. Approval metadata is not evidence that the owner actually approved; a separate human review remains required. A material change/replacement to a reviewed icon requires explicit reapproval and deliberate review of its manifest record and immutable calibration ledger where applicable. Audit/build after each accepted batch, preserve original data, and rerun browser tests. Native reproduction for the approved ten: `python tools/sprite-sources/approved-calibration.py --out /private/review/reproduced-ten`.


For **unapproved scratch candidates**, add `--catalogue /private/review/candidate-catalogue.json --source /private/review/native --metadata /private/review/candidate-metadata.json` to the contact/blind commands. The metadata has the same catalogue SHA, sprite entries, subject/material cues and file hashes as the approval example, but does not need to be approved to render private review sheets. Its `approval_status` should explicitly be unapproved. No candidates are inserted into the application until the owner reviews them. Existing approved entries and exact duplicate artwork are rejected from new-batch review.

## Integration and release

Integrate after catalogue approval, not before. Transfer the reviewed changes to the current main-derived review branch: `achievement-sprite-pack.js`, `achievement-sprites.js`, `achievement-tree-v2.js`, `achievements-v2.html`, `index.html`, `profile.js`, `assets/achievement-icons/`, `tools/sprite_pack.py`, `tools/sprite-sources/`, `docs/design/SPRITE-*`, `tests/sprite-pack*` and the narrow reviewed change to `tests/main-baseline-preservation.test.cjs`. Reconcile any subsequent base drift manually, especially profile and script cache lines. Baseline-preservation test strictly reverses only the known six sprite-related profile substitutions before checking original hash; do not weaken that protection to bypass a changed baseline. Run candidate semantic audit after integration and resolve any blocker before build.

The renderer, allowlist and release audit are count-independent. Actual browser tests inspect every manifest-mapped, guest-visible ID, so a hundreds-item final pack will take longer. Complete-art gate must be enforced at release, not calibration. Repeat desktop/mobile screenshots and actual frame contact sheets; run the existing catalogue/access/layout/dashboard/preservation suite, both browsers and accessibility/performance/hidden-art checks on the final candidate. All checks use local synthetic data, not production credentials. Distinct, visually credible original drawings and review of hundreds of objects are the major bottleneck; no automated palette or similarity metric can complete that work on its own. Never deploy a partial pack as a completed remaster.
