# Achievement sprite quality refinement (review, 2026-12-28)

## Audit and visual iterations

Actual local integrated review atlas at baseline `1ee949c`: 293 displayed nodes, including 9 concealed placeholders. Contact sheets covered all **284 visible sprites** across all seven domains and Convergence. Concealed artwork/titles were neither rendered nor exported by the contact-sheet tool. The total visible pixel distinction count was 194, but this count is not a target: progression siblings should deliberately share an object when the skill remains the same.

Two refinement and screenshot cycles changed **70 visible icons**, producing **232 distinct public 16×16 raster variants**. Shapes use original integer-grid geometry and a dark contour, not borrowed assets. New semantic contrasts:

- Running equipment versus all three elements of triathlon; bicycle wheel at a mountain for Everesting; a real indoor rowing ergometer silhouette instead of an on-water oar; parachute instead of feather.
- Push-up, one-arm push-up, one-arm pull-up, dead hang, L-sit, planche, front lever, flag, pistol squat, split, bridge, cartwheel and single-leg balance now have distinct body poses instead of dumbbells, rings, ribbons, bars or unrelated icons. Dance steps, martial belt and reflex bolt strengthen recognition.
- Pi glyph, visual rotation versus orthographic construction, periodic table, physics pendulum, refraction prism, derivative graph, logic grid, history column, open literature and letter tiles.
- A record, movie camera, arrangement score and editorial publication differ from headphones, still camera, piano and generic design sheet.
- Low-voltage breadboard, PCB, workstation, network, endpoint plug, machine-learning graph and release parcel are distinguishable; regression checks remain a checklist.
- Practical road check, keyring and preparedness kit differ from driver's licence, defensive security lock and first aid.
- Interpretation, mediation and feedback differ from debate, handshake and generic dialogue; science communication, citizen science, accessibility, field guide and oral archive each suggest their distinct interdisciplinary outcome.

Progression examples intentionally reuse family motifs: push-ups, run distances, speedcubing, swimming distances, chess, rowing, card sequences, spoken digit memory, and pi. Distance/count stamps convey actual stage; the triathlon variants S/H/F mean sprint/half/full (the unmarked variant is standard-distance). They are decorative recognition aids, not required to decode requirements from the artwork. Small stamp legibility, some abstract figurative silhouettes, and similar dark family glyphs remain subjective limitations. This is not a claim of 293 individually unique hand-drawn assets.

## Evidence and bounds

- Before/after contact sheets generated for eight categories and visually inspected. Actual desktop 1440×900 and mobile 390×844 browser atlas renders inspected after the second pass. Supplied approved grey/gold frames and card CSS unchanged.
- `tests/master-icon-review.browser.cjs` checks actual local harness: 293 nodes, 9 question-mark concealments with no image, 284 public sprites, 16×16 PNG natural sizes, no partially opaque/interpolated pixels, 22 semantic contrast pairs, 5 intentional progression pairs, actual pixelated CSS, both viewports and no external network requests.
- Existing `tests/master-achievement.browser.cjs` passes candidate detail, compact/expanded tree, pan/focus, catalogue, pin, partial, history, completion/undo, guide routing, saved notes and no production requests. Existing candidate/catalogue/layout tests pass; 1,293-node synthetic layout remains valid. Candidate quality test checks JS/JSON parity and 29 release gates.
- Existing main catalogue, identifiers, progression links, frame texture files, permissions and production account data unchanged. Review source texts updated only for proposed candidates; no award or deployment.
- No new font, texture, recording or third-party artwork introduced. Original code-native icon artwork uses the repository's existing renderer. Copyright status of legacy embedded typefaces remains an independent issue.
