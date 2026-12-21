# Achievement system (v0.6)

The shipped trees contain sample milestones. Edit definitions in the Supabase table `public.achievement_catalog` (one JSON array per domain). The website reads this catalog as a public, read-only resource and uses the last validated catalog or bundled samples when offline.

## Fields

- `id`: stable string, or the original number for an intellectual sample. Never reuse an ID for an unrelated milestone. Keep the ID unchanged when renaming a milestone.
- `parent`: null for a root, otherwise the ID of an earlier milestone within the same domain.
- `name`, `desc`, `difficulty`, `guide` (array of steps).
- `symbol` and `color`: original pixel icon and hex color from achievement-data.js; `legacy:true` uses an existing intellectual icon.
- `tracking`: `{ "kind": "manual" }`, `{ "kind": "counter", "goal": 10, "unit": "flags" }`, or `{ "kind": "record", "metric": 3, "goal": 100, "unit": "digits" }`.
- `hidden:true`: obscures a milestone in the interface until its prerequisite is completed. This is a UI reveal, not confidential storage.
- `sample:true`: marks provisional definitions.

Record metrics follow the Profile record order (0 chess rapid, 1 VO2 max, 2 5 km, 3 pi recall, 4 cube, 5 typing speed). Set `lower:true` for records where a smaller result is better. A saved qualifying record earns the milestone automatically once the prerequisite is earned.

Personal completions and progress metadata remain in browser storage. Previously completed IDs remain valid, and previously earned milestones have an unknown completion date rather than a made-up date. Account-based achievement sync is a future step; quest/record sync remains unchanged. The catalog contains no private progress.

All five domain arrays must be present and valid before a remote catalog is accepted. The catalog is checked on opening achievements/profile. Adding categories, rather than adding milestones within the existing domains, also requires updating the domain definitions in the frontend.
