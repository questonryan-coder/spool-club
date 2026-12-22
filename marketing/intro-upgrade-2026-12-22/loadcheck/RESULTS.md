# INTRO LOAD CHECK — v9900 ship gate (Dec 22, 2026)

Instruments (both in `marketing/.tools/`):
- `probe-intro-media-v9900.js` — ISOLATED media probe: Range-capable server (production-like; GitHub Pages serves Range), minimal tap-to-play page, phone viewport 412×915 @ DSF 2.625, Android Chrome UA, CDP throttling, fresh context per run. **This is the file-level gate.**
- `probe-intro-load-v9900.js` — FULL-PAGE probe: the real game on the house no-Range server, SW registering fresh. System context only — its bottleneck is page weight + SW precache storm + no Range, identical for every candidate.

Profiles: **slow4g** = 1.6 Mbps down / 750 kbps up / 150 ms RTT · **fast4g** = 10 Mbps / 5 Mbps / 50 ms RTT.

## Isolated media probe — click → playing / stalls (total) / outcome

| File | Bytes | slow4g r1 | slow4g r2 | fast4g r1 | fast4g r2 |
|---|---|---|---|---|---|
| old intro.mp4 (960×540) | 642,048 | 0.08 s / 1 stall 0.06 s / **ended** | 0.12 s / 1 stall 0.10 s / **ended** | 0.02 s / 0 / **ended** | 0.02 s / 0 / **ended** |
| staged ship 4K (3840×2160, CRF 21/12M) | 17,442,086 | first frame 3.71 s, playing 4.96 s / 19.7 s stalled / 1.6 s of film in 20 s — **FAIL** | — | 0.52 s / 4 stalls 4.43 s / ended (stretched past the game's 11 s cap) | 0.54 s / 4 stalls 4.54 s / ended (same) |
| cand-1440 (2560×1440, CRF 23/6M) | 7,828,062 | 1.47 s / starved, 5.44 s of film, 21.6 s stalled — **FAIL** | 1.47 s / 42.7 s stalled — **FAIL** | ~0 s / 0 / **ended** | 0.03 s / 0 / **ended** |
| cand-1080 (1920×1080, CRF 22/3.5M) | 4,808,212 | 0.87 s / starved, 6.34 s of film, 15.0 s stalled — **FAIL** | 0.91 s / 36.0 s stalled — **FAIL** | 0.02 s / 0 / **ended** | 0.02 s / 0 / **ended** |
| **cand-1080lite (1920×1080, CRF 24/2.2M) — SHIPPED** | **3,015,492** | first frame 0.40 s, playing 0.55 s / 5 stalls 5.90 s total, none ≥3 s / **ended** | first frame 0.42 s, playing 0.57 s / 4 stalls 5.13 s / **ended** | 0.02 s / 0 / **ended** | 0.02 s / 0 / **ended** |

Local (unthrottled) sanity: old and ship-4K both play to ended; ship-4K click→playing 417 ms.

## Full-page probe — system context (same rig artifact for every file)

- old intro: slow4g — watchdog-dismissed at ~3.4 s, no frame (×2); fast4g — dismissed ~3.3–4.4 s, no frame (loadedmetadata once at +3.2 s).
- wired v9900 (1080lite): local — **playing +339 ms, first frame +524 ms, 0 stalls, ended at 10.03 s, videoWidth 1920** (the wired game + gate + new file proven end-to-end); fast4g — dismissed ~3.3 s, no frame — the identical artifact the old file shows in this rig.

## Verdict

The staged 17.4 MB 4K encode **fails the bar** at both throttled profiles (stall-bound at Fast 4G; frozen at Slow 4G — the game's own 3 s watchdog would dismiss it). 1440p and full-rate 1080p also starve at Slow 4G. The shipped encode is the heaviest one that **completes at both profiles**: 1920×1080 CRF 24 / maxrate 2.2M from the treated 4K master — instant and stall-free at Fast 4G; at Slow 4G it starts in ~0.55 s with short buffering breaths (5.1–5.9 s cumulative, no single stall near the 3 s watchdog trip) and plays the whole film. Audio stream MD5 `8b19550238dcedda2fce8ccdec0a1333` — byte-identical to the source, as staged. 240 frames, 10.03 s, edit untouched.
