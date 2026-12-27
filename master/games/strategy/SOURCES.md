# Strategy Arena — original legal chess practice

This is a review-only single-player module. It trains coordinates, square-colour visualisation, geometric attacks/defences, mate in one and mate in two. A local score is not Elo, online rapid rating, FIDE rating, a completed blindfold game or achievement proof. No public ranking, player counts, matchmaking, accounts or production writes.

Rules: [FIDE Laws of Chess](https://handbook.fide.com/chapter/E012023), especially board orientation (2), movement and attacks (3), checkmate (5). Geometric attacks count the first occupied square along a sliding piece's ray, including friendly defended pieces, and pinned pieces still attack squares; they are not legal move lists. The board uses standard chess only, not Chess960.

## Original puzzle provenance

generate-puzzles.py uses seeded original legal random games, no opening book, engine position corpus, real player game, puzzle database or copied puzzle text. Seed 20261228. From 266 legal random games it selects 56 distinct positions: 32 unique mate-in-one (16 White/16 Black), 24 unique mate-in-two (12 White/12 Black), 8–30 pieces. Each puzzle in puzzles.mjs includes every move from the normal initial position, legal FEN, exactly one winning first move, and for mate-in-two every legal defensive reply and all immediate mating answers after that reply (39 exact defensive branches). The generator exhaustively checks all legal first moves and all defence branches; mate-in-two puzzles exclude any immediate mate-in-one. Some first moves are quiet; no scripted fake opponent move. On play, one legal defense is seeded and the player must complete the mate; feedback reports the full number of defenses and a real correction line.

[python-chess 1.11.2](https://github.com/niklasf/python-chess) (GPL-3.0-or-later) is an installable **build/test-only dependency**, not bundled with or loaded by the application. The original puzzle facts and generated move sequences are data, not library code. Runtime legal move validation uses [chess.js 1.4.0](https://github.com/jhlywa/chess.js) from its official npm release (BSD-2-Clause; full upstream notice in vendor/LICENSE.txt). Npm archive SHA-256 dce92e280439d7a16f645be94f22e6da50e579a1f3011d0a2381755bfe2c2ef7; bundled ESM build is unchanged except removal of the dangling source-map comment. No network lookup during play.

## Modes and limitations

Foundation coordinates show White perspective with no square labels; Challenge alternates White and Black. Square colours tests single-square mental recall or comparing two squares. Attack map asks for all geometric attacked/defended squares of one marked piece in a legal position, with typed list alternative. Foundation supports common pieces and White view; Challenge uses a different piece pool and mixed orientation. Tactics Foundation reveals legal targets after source selection; Challenge does not. Illegal attempts do not consume a question; a legal incorrect move ends that question, with the correct move/line and actual board markers. All 56 positions are original compositions from legal but not necessarily strong intermediate play; they are not an opening/endgame curriculum, tactical motif-complete bank or full chess opponent. Repeated puzzle exposure can inflate local scores.

Practice and UTC-day Daily consist of ten questions. Unlimited repeats after each pool is exhausted (up to 1000 answered tasks); no leaderboard. Result history is isolated under uc.master.strategy.v1, capped 100; other game records and achievement identifiers unaffected. UTC date captured at session start. Daily is reproducible for the same dataset, date, variant and difficulty; no single-player ranking or verified anti-cheat. Local results may be edited by a browser user.

Controls: click source/destination or type a UCI coordinate move (e2e4, e7e8q for promotion). Keyboard board uses arrow keys plus Enter/Space. Attack map supports typed comma/space-separated square list; square colour recall is fully textual. Coordinates is visual recognition; screen-reader square labels necessarily expose the square's name, so such scores are not comparable to visual recognition. At narrow widths below ~360px, 8×8 squares must shrink; use the full-size typed move/list controls where possible. No claim that these tasks independently validate blindfold play.

## Artwork and learning links

Original native 16×16 pixel sprites for six chess piece types in each colour and an original knight server icon. make-pieces.py regenerates them. Scaled 2×/3×/4× with pixelated rendering; no chess website/Minecraft assets copied. Shared Pixelify Sans and VT323 fonts have SIL OFL licences in master/shared/fonts. Uses the shared optional original click sound, no music. See the permanent design reference.

Direct links: Minigames `?game=strategy&variant=mate-in-two` (or any of five known challenge slugs); standalone page `strategy/index.html?variant=coordinates&mode=daily&level=challenge&start=1`. Unknown settings safely fall back. The game links to skill.chess Handbook pathway, retrieval/feedback article and existing i-chess1000 atlas standard without writing progress. Links use established shared identifiers.

## Reproduce

Install chess==1.11.2 for independent verification, then from repository root:

```sh
python master/games/strategy/tests/verify-puzzles.py /tmp/uc-strategy-attack-oracle.json
node --test master/games/strategy/tests/engine.test.mjs
node master/games/strategy/tests/browser.cjs
UC_STRATEGY_BROWSER=webkit node master/games/strategy/tests/browser.cjs
```

The Python audit generates independent geometric attack answers for every piece in each position; the Node suite compares them with chess.js. Browser tests need Playwright, Chromium/WebKit, local axe-core (AXE_CORE), screenshots to SCREENSHOT_DIR. No production service required.

## Proof and visual review

The independent Python audit passes for all 56 original witnesses and exact unique-mate solutions. The 24 mate-in-two positions contain 39 legal defensive branches, 43 final mating responses and six quiet first moves. The independent Python attack oracle contains 935 piece/square attack sets, all compared exactly with chess.js. Node's eight test groups cover all witnesses, every defensive branch, attacks, coordinates, deterministic rounds, castling/promotion/pins, illegal move rejection and isolated records.

Initial desktop play showed a redundant configuration panel competing with the board; active views now center the board and use a focused control panel. Initial mobile attack-map primary action was below the first viewport; moved it above the optional typed list. At 390px the board cells are at least 44px; compact 320px has a full-height typed move control. Dark-square hover now keeps sufficient contrast, and actual board orientation/coordinates are clear. A first axe pass found label/name mismatches at edge coordinates; labels now include the literal rank/file strings and correction symbols as well as the accessible full square/piece/state description. Manual contrast measurements (foreground against actual backgrounds, without helpful shadows): dark square coordinates 5.12:1, hover 6.55:1, light square 8.75:1, light hover 10.75:1, selected square 6.09:1, placeholder 9.94:1, main text 13.58:1, primary 6.83:1 (hover 5.09:1), correction symbols 12.23:1 and 9.58:1. Automated incomplete findings on single letters/checkmark glyphs are manually reviewed; literal glyphs are included in accessible names and non-color correction explanations.
