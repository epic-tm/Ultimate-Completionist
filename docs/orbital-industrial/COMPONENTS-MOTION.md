# Component catalogue and motion specification

This document describes behavior requirements, not implemented new components.

| Component | State/motion model | Guard rails |
|---|---|---|
| Opening Hyperspace V4 | Entry only, ~1.2s, acceleration/deceleration and cinematic reveal | Never used for destination navigation; reduced motion/skip; preserve approved source. |
| Galaxy background | Persistent camera, clouds, starfield, sunrise | Full colour, uninterrupted, constant velocity and seamless loop target; existing V5 reversal/hold unresolved. |
| Title logo and Start | Entrance, subtle highlight, selection, confirmation | Minimal logo and Start; continuous environment into menu. |
| Star Chart selector | Idle, hover/focus, selection, confirm, exit/return | Angular geometry-matched detached outline; physical compression/rebound, no generic inversion. |
| Endurance companion | Idle, selection and confirmation distinct, spatial transitions | Not a nav wheel, no obstruction; 3D model permission gate. |
| Holographic preview | Materialise/dissolve, depth, restrained projection distortion and scanlines | Proposed assets only; individual approval. |
| Persistent shell and destination | Coherent directional exit/entry and subtle camera orientation; reverse return | Preserve route state/URL/focus, environmental time and audio; no recurring warp or unnecessary black screen. |
| Achievement constellation | Overview, approach domain, domain tree, return | Preserve authentic pixel frames/tree and existing data. |
| Star Pointer | Primary immediately follows input; interpolated trail/directional blur and inertial rotation secondary | No artificial latency; mobile touch feedback; measure actual frame rate. |
| Profile | Existing casing, title/status/verified, compact nav, rich bio, Spotlight, Completion, Heatmap and Favourites | Protected baseline; existing motion preserved and accessible. |
| Dashboard, Library, Minigames, Settings | Task-specific surfaces and purposeful feedback | Functional clarity; do not obstruct learning, gameplay or settings. |

Every motion must have a reason, preserve continuity under interruption, respect reduced motion and visibility, use frame-rate-independent timing and avoid unnecessary redraws. Exact new duration/easing tokens open except opening and existing profile navigation/Spotlight. Instrument measured frame timestamps and input latency; do not infer 120 FPS from visual smoothness.
