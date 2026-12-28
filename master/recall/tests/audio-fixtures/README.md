# Synthetic audio test fixtures

These are generated silent mono signals, not music or extracted recordings.
They are test data only. Generation:
```sh
ffmpeg -hide_banner -loglevel error -f lavfi -i anullsrc=r=8000:cl=mono -t 0.5 -c:a libmp3lame -b:a 8k -f mp3 pipe:1 > silence-short.mp3
ffmpeg -hide_banner -loglevel error -f lavfi -i anullsrc=r=8000:cl=mono -t 65 -c:a libmp3lame -b:a 8k -f mp3 pipe:1 > silence-long.mp3
```
Observed encoded durations (including codec padding) are 0.648 s and 65.160 s.
Both are below the 450 KB encoded attachment limit. The browser test checks
the embedded SHA-256 values before exercising actual metadata gating.
No runtime dependency on ffmpeg is needed.
