# Catalogue balance preview (review only)
From the repository root, serve the files using a local HTTP server:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/review/catalogue-balance/`. Do not open the iframe source directly or use a file:// URL. The portable ZIP has the same root-relative structure. Press Stop (Ctrl+C) in the terminal when finished.

This is the actual approved Java-style advancement UI and geometry, not a second application. It contains the 263 frozen released achievements plus 277 proposed counted achievements, and the derived non-counted final title. The real main menu, active catalogue, progress and profile are unchanged. Browse all seven domains and connected overview; use the search, skill focus, compact/expanded modes, pan/zoom, details, and View guide and sources. The outer label and each detail distinguish review-only, proposed vs released definitions, and provisional artwork. Nothing can be claimed or saved; the iframe runs with scripts only, without same-origin access, forms, top navigation or external network connections. No account, release policy, sync or tracking persistence module is loaded. Source URLs are selectable text, not externally loading links.

All 541 records have a specific learning pathway: 253 candidate-specific authored inline guides, plus 288 exact training-guide mappings (264 existing/final and 24 candidates) from the previously reviewed definitive commit 80ec9705. Snapshot provenance is visible in the static records. The review displays exact published/proposed assessment requirement and verification separately from learning exercises, and exposes the audited rationale for proposed definitions. For maintainers, tools/build-preview-handbook-snapshot.mjs reproducibly imports only prior local reviewed guide fields; the archive stays source-traceable. Prior guide tests are practice guidance, not new eligibility or external certification; guide integration and thresholds require owner approval. Hidden achievements remain concealed in the review UI, not security secrets in the repository.

Art is intentionally partial: ten individually approved native achievement items and seven separately approved domain icons are loaded through the shared local stable-ID resolver. The overview, derived final title and all other items/skill symbols stay provisional. Regenerate after future explicitly approved pack integration with `python tools/build-catalogue-preview.py`; the builder keeps the versioned pair exactly once and refuses incomplete integration. No fallback icon is represented as final.

No production data, account, published progress, release or deployment changes. See `docs/review/CATALOGUE-BALANCE-REPORT.md` and the machine-readable proposal for evidence and outstanding release gates.
