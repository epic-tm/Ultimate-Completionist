# Profile bio compatibility: AniList-flavored Markdown (AFM)

Source of behavior, checked on 30 December 2026:

- AniList guide: https://anilist.co/forum/thread/6125 . Read the actual public thread source and rendered body via the documented GraphQL endpoint (Thread ID 6125, `body(asHtml:false)` and `body(asHtml:true)`).
- Percentage-sized images: https://anilist.co/forum/thread/6125/comment/132529 (public comment source confirms `img50%(url)`).
- Alternative centering: https://anilist.co/forum/thread/6125/comment/517175 (public comment source confirms `+++…+++` and combination with spoilers).
- AniList API reference: https://docs.anilist.co/reference/object/thread
- CommonMark parsing: https://github.com/markedjs/marked/releases/tag/v17.0.5 . Local Marked 17.0.5 UMD bundle (source file SHA-256 `0db7abc826b5ac76f6ed11951ae34074ba50438ce6ea8d52889203779e5cbbad`) is scoped in `uc-afm.js`, license reproduced in that file, no remote script or package fetched by profile visitors. Only the source-map comment is removed.

## Supported behavior

- Single Markdown line breaks render as line breaks; paragraphs, horizontal rules, headings 1–5, setext headings, quotes, nested quotes, ordered and unordered lists.
- AFM bold (`**`, `__`), italic (`*`, `_`), strike (`~~`), nesting, escape characters and HTML character references; code spans and fenced/indented code.
- Centering with `~~~…~~~`, `+++…+++`, HTML center and allowlisted align values; spoilers `~!…!~`, safe native details disclosure, nested spoilers.
- Regular Markdown images/links, linked images, `imgNN(url)`, `imgNN%(url)`, `img(url)` with explicit sizing, secure HTTPS image normalization and responsive caps. Parent profile CSS controls visual proportions.
- Standard Markdown links, autolinks; limited safe equivalents for supported HTML formatting (no arbitrary HTML/CSS/attributes).
- YouTube ID/recognized YouTube URL and `webm(url)`: media makes no third-party player request until intentionally activated.
- Two-space nested mixed lists, including ordered parents that require greater indentation in CommonMark; source never mutated by rendering.
- Existing custom emoji map still expands ordinary text through its established trusted callback, not code spans.

## Backward compatibility

Legacy saved bios have no version prefix and preserve `__underline__`, `:: centered line` and `||spoiler||` alongside nonambiguous AFM extensions. Explicit AFM storage has an exact 17-character prefix `<!--uc-afm:v1-->\n`; this marker is not part of editor text. Empty/new biographies open in AFM mode. `encode()` enforces the existing 2000 Unicode code-point limit inclusive of the prefix (1983 source characters for AFM). The renderer only decodes stored format once; explicit mode takes raw editor text. No database or stored account data migration.

## Deliberate security and reliability differences

- Do not replicate the historical AniList underscore-short-text or spoiler/center rendering bugs, nor formatting literal examples inside code.
- Unrestricted HTML is not accepted. The Markdown-generated HTML is parsed in an inert template, then allowlisted HTML nodes are reconstructed individually (never adopted). No user-provided event handlers, arbitrary CSS, forms, scripts, MathML, SVG markup, arbitrary iframe, raw video player, executable URL scheme or embedded data URI. Raw inline HTML may not support every undocumented AniList quirk. AFM underlining is not supported by the guide; the legacy mode retains it.
- HTTPS-only links, HTTPS images (plain HTTP image URLs upgraded where possible), safe external link target/rel/referrer behavior. Raw invalid or unsupported tags are suppressed or their harmless text is retained. We do not replicate AniList anime/manga card previews or host-dependent third-party effects.
- Videos do not autoplay; click-to-load avoids unwanted third-party traffic and uses a restricted known YouTube embed or direct HTTPS media with standard controls. Browser-dependent playback, remote video availability and host policies remain variable.
- The parser bounds normal stored source to the existing RPC limit; excessive malformed stored input falls back to literal text rather than consuming unbounded parsing work. User source is never truncated by encoding.

## Test evidence

Run `CHROMIUM_PATH=/path/to/chromium python tests/afm-browser.py --screenshots /tmp/uc-afm` (or use installed Playwright Chromium). Tests cover actual browser DOM, phone and desktop viewports, legacy compatibility, version encoding, hard breaks, nested formatting, width and link behavior, headings, quotes and mixed two-space lists, inert code, nested spoiler disclosure, on-demand media and malicious HTML/URL stripping. All remote fixture traffic intercepted and no actual user profile data or real third-party media contacted. Actual profile entry-point regression is separately covered by `tests/profile-main-browser.py`.

This is a scoped compatibility implementation, not a claim that every undocumented AniList extension, its internal parser, or its personalized CSS behaviors have been reproduced.

## Shared Bio and Activity editor

Both use a single icon toolbar/action implementation: 18px icons, compact 40px clickable targets, native tooltip/accessible labels, keyboard formatting shortcuts, native emoji picker, and the same preview renderer. The owner can change a legacy bio's mode explicitly; new posts always use AFM with the existing 4000-code-point RPC limit inclusive of the 17-character marker (3983 source). Historical unmarked posts keep their previous renderer and data. Pinned/recent/Activity post views use the same dispatcher. Publish remains a labeled action immediately after the source field; pin/delete use compact icon controls and original ownership/confirmation checks. No schema or existing account data migration. Actual entrypoint test `tests/profile-rich-editor-browser.py` uses synthetic account RPC, checks touch/keyboard/DOM and production write isolation.
