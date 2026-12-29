# Achievement family-tree design refinement (review only)

Base: main `d5dffe136099343aa0fa6873b114f5fa9fc2cba4`. This changes the real achievement iframe, not a standalone design proof or alternate catalogue.

- Main's embedded J typeface binary, original item renderers and original 52×52 grey/gold frames remain unchanged. The chrome keeps the existing bold heading hierarchy, with taller line boxes and 16px form controls for phone readability. Short landscape layouts use a single toolbar row.
- The 160×160 owner-authored stone JPG is copied byte-for-byte; SHA-256 `66ba9284384aaa0a88b761443d01fcc40a2c72374ca47d4cce20b6d4888251d9`. CSS tiles the original image with nearest-neighbour rendering at 32×32 CSS px (the visible texture has a 16×16 pixel grid). No altered texture or replacement asset. The monochrome gateway remains the surrounding site background, not the achievement canvas.
- Each actual achievement has one primary progression parent chosen from recorded same-skill links, favouring the deepest valid parent and then same discipline. Additional and cross-domain links stay in the existing detail panel. Navigation-only skill/domain roots are not unlock requirements, achievements, or completion count entries. Groups with only one natural entry do not gain an unnecessary skill frame.
- Compact domain families use a shared horizontal spine, with organic groups above and below, individually packed by depth contours. Dedicated skill focus retains the single left-to-right tree. Expanded cards use the same parent topology with variable measured heights. Hidden labels/icons are not revealed by the new navigation structure.
- The overview packs all seven families outward from the central final-title node surrounded by convergence families. Native sprites remain upright. Multiple deterministic sector packings compete for the closest root positions, no overlapping sector bounds. White-interior, black-outlined orthogonal paths use shared gutters; dedicated overview trunk routing avoids unrelated cards. On whole-map zoom, stroke width is maintained for readability. Domain roots identify and navigate to their actual views.
- Default compact views start at useful scale with real starter nodes, with explicit Start and Fit controls; full-fit zoom is optional. No difficulty legend or special Legendary connector. Actual published catalogue, IDs, claim and save models, handbook routes, and historical records are unchanged. Existing guest access remains public, claims remain signed-in only.

Validation: catalogue, access and family-tree geometry suites; the geometry suite includes every domain and both modes at 390/1440, focused skills, 24 extra achievements per domain, all four complete atlas variants, 1,264-node growth, 31 additional convergence achievements, exact connectivity, cycle and overlap prevention, and orthogonal routes that never traverse unrelated card interiors. Browser suite preserves existing progress, guest, search, guide and sprite coverage while checking the new texture and connected tree. No production DB calls are needed for testing.

## Reference-density refinement, 29 Dec

Based on the owner's requested closer Java reference spacing. The original standard frame alpha bounding box is 44×44 within its 52×52 hitbox; challenge art occupies all 52×52. The measured reference pitch-to-visible-width ratios are approximately 1.37 horizontal and 1.16 vertical. The new ordinary compact center pitches are 60×54 CSS pixels (1.36/1.23 for the standard art, 2px full-box clearance between adjacent challenge rows), down from 68×64, with no reduction in actual frame or icon dimensions. Wires extend to the visible art edge instead of the transparent frame padding. Family gaps, canvas padding and center packing were tightened separately. All domain and convergence labels are placed against actual reserved card bounds, rather than overlaying adjacent achievements. Compact geometry and orthogonal routes are reused while catalogue source nodes remain identical; a catalogue replacement invalidates the reuse, and expanded card heights are still measured.

| View | Prior compact canvas | Refined compact canvas | Area reduction |
|---|---:|---:|---:|
| Overview | 3,088×2,816 | 2,482×2,116 | 39.6% |
| Physical | 1,162×1,096 | 932×868 | 36.5% |
| Mental | 522×760 | 436×584 | 35.8% |
| Intellectual | 978×712 | 804×544 | 37.2% |
| Creative | 842×760 | 684×584 | 37.6% |
| Technical | 774×792 | 624×611 | 37.8% |
| Practical | 774×648 | 624×490 | 39.0% |
| Communication | 750×504 | 620×368 | 39.6% |

Desktop Physical fit opens at 76% instead of 60%, showing more readable, larger frames; phone starts at the same native 100% as before. Same full catalogue, same frames, original font, unchanged chrome/texture, no Dashboard or account-data changes. Catalogue, access and geometric tests passed, including explicit 60×54 pitch, line endpoints, 1,264-node growth, 31 additional convergence achievements and no route through unrelated card interiors. The real Chromium site was rendered at desktop and 3× phone sizes; all seven overview domain labels visible, zero label/card collisions, no page errors. Physical iPhone Safari remains untested. The review does not modify production or merge into main.
