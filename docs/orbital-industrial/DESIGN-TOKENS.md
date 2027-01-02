# Design tokens — observed baseline, not a new theme

Source: owner directive §09 and exact repository baseline 8961b78d80d2b829ced0d68a9f0dc6adcf173b33. Existing CSS audit recovered by Stage 1. CSS variable names are not invented here.

| Role | Value / behavior | Status |
|---|---|---|
| Primary graphite | #202020 | Owner reference |
| Dark graphics | #171717–#191919 | Owner reference |
| Secondary surface | approximately #272727 | Owner reference |
| Primary light typography, dynamic default accent | #C2C2C2 | Existing baseline |
| Profile V4 cast polymer / diagonal graphics | #2A2A2A; #1D1D1D/#232323/#1E1E1E | Existing baseline |
| Halftones | 2.5px pitch; 0.23–0.52px CSS radial-gradient radius/stops (not measured rendered dot diameter) | Existing baseline |
| Casing | 1px #5B5B5B; 22px radius | Existing baseline |
| Recess | 5px #111; 12px radius | Existing baseline |
| V5 selected plate | Light plate, black type, #EEE/#555 bevel | Existing baseline |
| Indicator track | 125° stripe | Existing baseline |
| Navigation transition | 190ms cubic-bezier(.2,.8,.2,1); 120ms preview | Existing baseline |
| Heading | Barlow Condensed ExtraBoldItalic 800, #C2C2C2 | Existing baseline |
| Engraved labels/upright numbering | IBM Plex Sans | Existing baseline |
| Universal natural body | Noto Sans 100–900; ordinary body regular/medium | Existing baseline |
| Verified | 22px, 6px gap | Existing baseline |
| Status | #19191B, transparent outline, joined thought dots | Existing baseline |
| Title | square, 2px rounding | Existing baseline |

No glow or text strokes on mechanical typography. Preserve accent as dynamic personal property. Primary interface monochrome; Galaxy untouched full saturation. Off-white ceramic, brushed metal, chamfers, detached outlined buttons and controlled depth are direction requirements; exact new values remain open until validated. Do not use these observations to overwrite existing code during Stage 1.
